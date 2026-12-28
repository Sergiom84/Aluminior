/** Cobros a cuenta y vencimiento contra PostgreSQL efímero. Serie propia. */
import { afterAll, beforeEach, describe, expect, it } from 'vitest'
import { eq, inArray, isNotNull, sql } from 'drizzle-orm'
import { crearDb, diagnosticoPostgres, schema } from '@aluminior/db'
import { urlDePruebasValidada } from '@aluminior/db/pruebas'
import { borrarPresupuesto, enTransaccionDrizzle } from '../../app/dashboard/presupuestos/_lib/borrado/index.ts'
import { apuntarCobro, crearAlbaran, eliminarCobro, emitirFactura, leerCobros, type DocumentoCobro } from './index.ts'

const db = crearDb(urlDePruebasValidada(process.env.TEST_DATABASE_URL))
const SERIE = 'QA-COB'
const CLIENTE = 'QACOB1'
const USUARIO = 'qa@aluminior'
const { cobrosACuenta: cobros, presupuestos, albaranes, facturas } = schema
let siguiente = 950001

async function limpiar() {
  const ids = (t: typeof presupuestos | typeof albaranes | typeof facturas) =>
    db.select({ id: t.id }).from(t).where(eq(t.serie, SERIE))
  // De la última copia al original: la clave ajena impide el orden contrario.
  await db.delete(cobros).where(inArray(cobros.facturaId, ids(facturas)))
  await db.delete(cobros).where(inArray(cobros.albaranId, ids(albaranes)))
  await db.delete(cobros).where(inArray(cobros.presupuestoId, ids(presupuestos)))
  await db.delete(facturas).where(eq(facturas.serie, SERIE))
  await db.delete(albaranes).where(eq(albaranes.serie, SERIE))
  await db.delete(presupuestos).where(eq(presupuestos.serie, SERIE))
  await db.delete(schema.clientes).where(eq(schema.clientes.codigo, CLIENTE))
}
beforeEach(async () => {
  await limpiar()
  await db.insert(schema.clientes).values({ codigo: CLIENTE, nombre: 'Cliente QA' })
})
afterAll(async () => { await limpiar(); await db.$client.end({ timeout: 5 }) })

async function presupuesto(estado = 'PENDIENTE'): Promise<DocumentoCobro> {
  const [p] = await db.insert(presupuestos).values({ numero: siguiente++, serie: SERIE, creadoPor: USUARIO, fecha: '2095-11-05', estado,
    clienteCodigo: CLIENTE, tarifa: 1, subtotal: '1883.02', baseImponible: '1883.02', cuotaIva: '395.43',
    total: '2278.45' }).returning()
  await db.insert(schema.lineas).values({ presupuestoId: p!.id, orden: 1, tipo: 'ARTICULO', descripcion: 'QA',
    cantidad: '1', precioUnitario: '1883.02', total: '1883.02' })
  return { tipo: 'presupuesto', id: p!.id }
}
function conId(tipo: DocumentoCobro['tipo'], r: Awaited<ReturnType<typeof crearAlbaran>>): DocumentoCobro {
  if (!r.ok) throw new Error(r.mensaje)
  return { tipo, id: r.id }
}
const albaran = async (p: DocumentoCobro) =>
  conId('albaran', await crearAlbaran(db, { presupuestoId: p.id, fecha: '2095-12-04' }, USUARIO))
const factura = async (a: DocumentoCobro) =>
  conId('factura', await emitirFactura(db, { albaranId: a.id, fecha: '2095-12-04' }, USUARIO))
const apuntar = (documento: DocumentoCobro, importe: string, fecha = '2095-11-09') =>
  apuntarCobro(db, { documento, fecha, importe }, USUARIO)

describe('cobros a cuenta', () => {
  it('se copian de presupuesto a albarán y a factura y rebajan el vencimiento, como en la 260226', async () => {
    const p = await presupuesto()
    expect(await apuntar(p, '2278,46')).toEqual({ ok: true })
    const a = await albaran(p)
    const f = await factura(a)
    for (const documento of [p, a, f]) {
      const { cobros: filas, recibido } = await leerCobros(db, documento)
      expect(filas.map(c => [c.fecha, c.importe, c.copiado])).toEqual([['2095-11-09', '2278.46', documento !== p]])
      expect(recibido).toBe('2278.46')
    }
    expect((await leerCobros(db, f)).vencimiento).toEqual({ fecha: '2095-12-05', importe: '-0.01' })
    const [cabecera] = await db.select().from(facturas).where(eq(facturas.id, f.id))
    expect(cabecera).toMatchObject({ baseImponible: '1883.02', cuotaIva: '395.43', total: '2278.45' })
  })

  it('sin cobros vence el total; uno apuntado en la factura lo recalcula y eliminarlo lo restaura', async () => {
    const f = await factura(await albaran(await presupuesto()))
    const vence = async () => (await leerCobros(db, f)).vencimiento?.importe
    expect(await vence()).toBe('2278.45')
    await apuntar(f, '1000')
    await apuntar(f, '78.45', '2095-12-20')
    expect(await vence()).toBe('1200.00')
    const [primero] = (await leerCobros(db, f)).cobros
    expect(await eliminarCobro(db, { documento: f, cobroId: primero!.id }, USUARIO)).toEqual({ ok: true })
    expect(await vence()).toBe('2200.00')
  })

  it('cobros simultáneos en una factura cuentan todos', async () => {
    const f = await factura(await albaran(await presupuesto()))
    await Promise.all(Array.from({ length: 6 }, () => apuntar(f, '100')))
    expect(await leerCobros(db, f)).toMatchObject({ recibido: '600.00', vencimiento: { importe: '1678.45' } })
  })

  it('un cobro simultáneo al albarán se copia o se rechaza, nunca se pierde', async () => {
    const p = await presupuesto()
    const [cobro, a] = await Promise.all([apuntar(p, '50'), albaran(p)])
    expect((await leerCobros(db, a)).recibido).toBe(cobro.ok ? '50.00' : '0.00')
    expect((await leerCobros(db, p)).recibido).toBe(cobro.ok ? '50.00' : '0.00')
  })

  it('un documento que ya pasó al siguiente no admite cambios, ni se elimina una copia', async () => {
    const p = await presupuesto()
    await apuntar(p, '10')
    const a = await albaran(p)
    const [original] = (await leerCobros(db, p)).cobros
    const [copia] = (await leerCobros(db, a)).cobros
    expect(await apuntar(p, '10')).toMatchObject({ ok: false, mensaje: expect.stringContaining('ya tiene el albarán') })
    expect(await eliminarCobro(db, { documento: p, cobroId: original!.id }, USUARIO)).toMatchObject({ ok: false })
    expect(await eliminarCobro(db, { documento: a, cobroId: copia!.id }, USUARIO))
      .toMatchObject({ ok: false, mensaje: expect.stringContaining('documento anterior') })
    // Tampoco nombrando un documento distinto del suyo.
    expect(await eliminarCobro(db, { documento: a, cobroId: original!.id }, USUARIO)).toMatchObject({ ok: false })
    await factura(a)
    expect(await apuntar(a, '10')).toMatchObject({ ok: false, mensaje: expect.stringContaining('ya está en la factura') })
    expect((await leerCobros(db, a)).editable).toBe(false)
  })

  it.each(['0', '0,00', '-5', '1.500', '1,234', 'abc', ''])('rechaza el importe «%s»', async importe => {
    const p = await presupuesto()
    expect((await apuntar(p, importe)).ok).toBe(false)
    expect((await leerCobros(db, p)).cobros).toEqual([])
  })

  it('no se apunta en un presupuesto anulado ni inexistente', async () => {
    expect(await apuntar(await presupuesto('ANULADO'), '5')).toEqual({ ok: false, mensaje: 'El presupuesto está ANULADO' })
    expect(await apuntar({ tipo: 'presupuesto', id: crypto.randomUUID() }, '5')).toMatchObject({ ok: false })
  })

  it('un presupuesto con cobros no se elimina hasta quitarlos', async () => {
    const p = await presupuesto()
    await apuntar(p, '10')
    const borrar = () => borrarPresupuesto(
      { usuarioActual: async () => USUARIO, enTransaccion: enTransaccionDrizzle(db) }, p.id)
    expect(await borrar()).toMatchObject({ ok: false, motivo: 'CON_COBROS' })
    await eliminarCobro(db, { documento: p, cobroId: (await leerCobros(db, p)).cobros[0]!.id }, USUARIO)
    expect(await borrar()).toMatchObject({ ok: true })
  })
})

describe('la base lo impide aunque se salte el servicio', () => {
  const restriccion = async (trabajo: PromiseLike<unknown>) =>
    diagnosticoPostgres(await Promise.resolve(trabajo).then(() => null, e => e))?.constraint_name

  it('un documento por apunte, importe positivo y una sola copia', async () => {
    const p = await presupuesto()
    await apuntar(p, '10')
    const a = await albaran(p)
    const base = { fecha: '2095-11-09', importe: '10' }
    expect(await restriccion(db.insert(cobros).values(base))).toBe('cobros_a_cuenta_documento_check')
    expect(await restriccion(db.insert(cobros).values({ ...base, presupuestoId: p.id, albaranId: a.id })))
      .toBe('cobros_a_cuenta_documento_check')
    expect(await restriccion(db.insert(cobros).values({ ...base, albaranId: a.id, importe: '0' })))
      .toBe('cobros_a_cuenta_importe_check')
    const [copia] = await db.select().from(cobros).where(sql`${eq(cobros.albaranId, a.id)} AND ${isNotNull(cobros.origenId)}`)
    expect(await restriccion(db.insert(cobros).values({ ...base, albaranId: a.id, origenId: copia!.origenId })))
      .toBe('cobros_a_cuenta_origen_uq')
  })
})
