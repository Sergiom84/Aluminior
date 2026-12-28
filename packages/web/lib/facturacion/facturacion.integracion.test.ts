/**
 * Albarán y factura contra PostgreSQL efímero. Serie propia: la numeración es
 * por serie, así que ninguna otra suite puede moverla.
 */
import { afterAll, beforeEach, describe, expect, it } from 'vitest'
import { asc, eq, inArray, like } from 'drizzle-orm'
import { crearDb, diagnosticoPostgres, schema } from '@aluminior/db'
import { urlDePruebasValidada } from '@aluminior/db/pruebas'
import { crearAlbaran, emitirFactura } from './index.ts'

const db = crearDb(urlDePruebasValidada(process.env.TEST_DATABASE_URL))
const SERIE = 'QA-FAC'
const CLIENTE = 'QAFAC1'
const USUARIO = 'qa@aluminior'
let siguiente = 960001

async function limpiar() {
  await db.delete(schema.facturas).where(eq(schema.facturas.serie, SERIE))
  await db.delete(schema.albaranes).where(eq(schema.albaranes.serie, SERIE))
  await db.delete(schema.presupuestos).where(eq(schema.presupuestos.serie, SERIE))
  await db.delete(schema.clientes).where(like(schema.clientes.codigo, 'QAFAC%'))
}
beforeEach(async () => {
  await limpiar()
  await db.insert(schema.clientes).values({ codigo: CLIENTE, nombre: 'Cliente QA', nif: 'QA-NIF', cp: '50000' })
})
afterAll(async () => { await limpiar(); await db.$client.end({ timeout: 5 }) })

async function presupuesto(cambios: Partial<typeof schema.presupuestos.$inferInsert> = {}, valorada = true) {
  const [p] = await db.insert(schema.presupuestos).values({ numero: siguiente++, serie: SERIE, creadoPor: USUARIO, fecha: '2096-02-10',
    clienteCodigo: CLIENTE, obraTexto: 'Obra QA', tarifa: 1, subtotal: '692.31', baseImponible: '692.31',
    cuotaIva: '145.39', total: '837.70', ...cambios }).returning()
  await db.insert(schema.lineas).values([
    { presupuestoId: p!.id, orden: 1, tipo: 'CERRAMIENTO', descripcion: 'Ventana QA', cantidad: '1',
      anchoMm: 1750, altoMm: 600, precioUnitario: '512.31', total: '512.31' },
    { presupuestoId: p!.id, orden: 2, tipo: 'ARTICULO', descripcion: 'Remate QA', cantidad: '1', pvpManual: true,
      precioUnitario: valorada ? '180' : null, total: valorada ? '180' : null, valoracionCompleta: valorada },
  ])
  return p!.id
}
const albaran = (presupuestoId: string, fecha = '2096-03-01') => crearAlbaran(db, { presupuestoId, fecha }, USUARIO)
const factura = (albaranId: string, fecha = '2096-03-01', clienteCodigo?: string) =>
  emitirFactura(db, { albaranId, fecha, clienteCodigo }, USUARIO)
async function albaranOk(fecha?: string, cambios?: Parameters<typeof presupuesto>[0]) {
  const r = await albaran(await presupuesto(cambios), fecha)
  if (!r.ok) throw new Error(r.mensaje)
  return r
}
const leerFactura = async (id: string) => ({
  cabecera: (await db.select().from(schema.facturas).where(eq(schema.facturas.id, id)))[0]!,
  lineas: await db.select().from(schema.facturasLineas).where(eq(schema.facturasLineas.facturaId, id))
    .orderBy(asc(schema.facturasLineas.orden)),
})

describe('presupuesto → albarán → factura', () => {
  it('copia cliente, líneas e importes, con la nota de origen delante', async () => {
    const id = await presupuesto()
    const a = await albaran(id)
    expect(a).toMatchObject({ ok: true, numero: 960001 })
    const f = await factura(a.ok ? a.id : '')
    expect(f).toMatchObject({ ok: true, numero: 960001 })

    const { cabecera, lineas } = await leerFactura(f.ok ? f.id : '')
    expect(cabecera).toMatchObject({ clienteNombre: 'Cliente QA', clienteNif: 'QA-NIF', obra: 'Obra QA',
      baseImponible: '692.31', cuotaIva: '145.39', total: '837.70' })
    expect(lineas.map(l => [l.tipo, l.codigo, l.total])).toEqual([
      ['NOTA', null, '0.00'], ['CERRAMIENTO', 'GRUPO', '512.31'], ['ARTICULO', null, '180.00']])
    expect(lineas[0]!.descripcion).toMatch(/^Presupuesto Nº 96\d{4} Rev\. 0 {2}Fecha: 10\/02\/2096 {3}Ref\/Obra: Obra QA$/)
    const [p] = await db.select().from(schema.presupuestos).where(eq(schema.presupuestos.id, id))
    expect(p!.estado).toBe('ACEPTADO')
  })

  it('un presupuesto abonado conserva su estado', async () => {
    const id = await presupuesto({ estado: 'ABONADO' })
    expect((await albaran(id)).ok).toBe(true)
    const [p] = await db.select().from(schema.presupuestos).where(eq(schema.presupuestos.id, id))
    expect(p!.estado).toBe('ABONADO')
  })

  it('la factura no cambia si después cambian el presupuesto o el cliente', async () => {
    const id = await presupuesto()
    const a = await albaran(id)
    const f = await factura(a.ok ? a.id : '')
    const antes = await leerFactura(f.ok ? f.id : '')
    await db.update(schema.presupuestos).set({ obraTexto: 'Otra', total: '1' }).where(eq(schema.presupuestos.id, id))
    await db.update(schema.lineas).set({ descripcion: 'Otra', total: '1' }).where(eq(schema.lineas.presupuestoId, id))
    await db.update(schema.clientes).set({ nombre: 'Otro', nif: 'OTRO' }).where(eq(schema.clientes.codigo, CLIENTE))
    expect(await leerFactura(f.ok ? f.id : '')).toEqual(antes)
  })

  it('una línea sin valorar impide el albarán y no consume número', async () => {
    const id = await presupuesto({}, false)
    expect(await albaran(id)).toEqual({ ok: false, mensaje: 'Hay líneas sin valorar: 2' })
    expect(await db.select().from(schema.albaranes).where(eq(schema.albaranes.serie, SERIE))).toEqual([])
    expect(await albaranOk()).toMatchObject({ numero: 960001 })
  })
})

describe('sin duplicados ni saltos', () => {
  it('dos altas simultáneas del mismo origen crean un solo documento', async () => {
    const id = await presupuesto()
    const albaranes = await Promise.all([albaran(id), albaran(id), albaran(id)])
    expect(albaranes.filter(r => r.ok)).toHaveLength(1)
    const a = albaranes.find(r => r.ok)!
    const facturas = await Promise.all([factura(a.ok ? a.id : ''), factura(a.ok ? a.id : '')])
    expect(facturas.filter(r => r.ok)).toHaveLength(1)
    expect(facturas.find(r => !r.ok)).toMatchObject({ mensaje: 'El albarán ya está en la factura 960001' })
  })

  it('ocho altas simultáneas numeran seguido', async () => {
    const ids = await Promise.all(Array.from({ length: 8 }, () => presupuesto()))
    const albaranes = await Promise.all(ids.map(id => albaran(id)))
    const esperados = Array.from({ length: 8 }, (_, i) => 960001 + i)
    expect(albaranes.map(r => r.ok && r.numero).sort()).toEqual(esperados)
    const facturas = await Promise.all(albaranes.map(r => factura(r.ok ? r.id : '')))
    expect(facturas.map(r => r.ok && r.numero).sort()).toEqual(esperados)
  })

  it('la base rechaza una segunda factura aunque se salte el servicio', async () => {
    const a = await albaranOk()
    const f = await factura(a.id)
    const { id: _id, numero: _n, ...copia } = (await leerFactura(f.ok ? f.id : '')).cabecera
    const error = await db.insert(schema.facturas).values({ ...copia, numero: 960099 }).then(() => null, e => e)
    expect(diagnosticoPostgres(error)?.constraint_name).toBe('facturas_albaran_uq')
  })
})

describe('fechas y cliente', () => {
  it('rechaza una factura anterior a su albarán o a la última de la serie', async () => {
    const [uno, dos] = [await albaranOk('2096-03-01'), await albaranOk('2096-03-01')]
    expect(await factura(uno.id, '2096-02-28')).toMatchObject({ ok: false, mensaje: expect.stringContaining('anterior al albarán') })
    expect(await factura(uno.id, '2096-03-10')).toMatchObject({ numero: 960001 })
    expect(await factura(dos.id, '2096-03-09')).toMatchObject({ ok: false, mensaje: expect.stringContaining('10/03/2096') })
    expect(await factura(dos.id, '2096-03-10')).toMatchObject({ numero: 960002 })
  })

  it('el ejercicio nuevo empieza en 0001', async () => {
    const [uno, dos] = [await albaranOk('2096-12-31'), await albaranOk('2097-01-02')]
    expect([uno.numero, dos.numero]).toEqual([960001, 970001])
    expect(await factura(uno.id, '2096-12-31')).toMatchObject({ numero: 960001 })
    expect(await factura(dos.id, '2097-01-02')).toMatchObject({ numero: 970001 })
  })

  it('sin ficha hay albarán, pero la factura exige elegir cliente', async () => {
    const a = await albaranOk(undefined, { clienteCodigo: null, nombreLibre: 'Nombre suelto' })
    expect(await factura(a.id)).toEqual({ ok: false, mensaje: 'Elige un cliente con ficha para facturar' })
    expect(await factura(a.id, undefined, 'NOEXISTE')).toEqual({ ok: false, mensaje: 'El cliente no existe' })
    expect(await factura(a.id, undefined, CLIENTE)).toMatchObject({ ok: true })
  })

  it('no deja borrar un documento que tiene otro detrás', async () => {
    const id = await presupuesto()
    const a = await albaran(id)
    await factura(a.ok ? a.id : '')
    for (const borrar of [
      () => db.delete(schema.presupuestos).where(eq(schema.presupuestos.id, id)),
      () => db.delete(schema.albaranes).where(inArray(schema.albaranes.id, [a.ok ? a.id : ''])),
    ]) expect(diagnosticoPostgres(await borrar().then(() => null, e => e))?.code).toMatch(/^2350[13]$/)
  })
})
