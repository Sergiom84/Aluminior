/** Anticipo facturado y línea añadida al pedido (F4) contra PostgreSQL efímero. Serie propia. */
import { afterAll, beforeEach, describe, expect, it } from 'vitest'
import { asc, eq, inArray, isNotNull, like, sql } from 'drizzle-orm'
import { crearDb, diagnosticoPostgres, schema } from '@aluminior/db'
import { urlDePruebasValidada } from '@aluminior/db/pruebas'
import {
  anadirLineaPedido, apuntarCobro, crearAlbaran, crearAlbaranDePedido, crearPedido, eliminarCobro, emitirFactura,
  facturarAnticipo, leerCobros, leerFactura, leerPedido, listarFacturas, type DocumentoCobro, type ResultadoEmision,
} from './index.ts'

const db = crearDb(urlDePruebasValidada(process.env.TEST_DATABASE_URL))
const SERIE = 'QA-ANT'
const CLIENTE = 'QAANT1'
const USUARIO = 'qa@aluminior'
const { cobrosACuenta: cobros, presupuestos, pedidos, albaranes, facturas, facturasLineas } = schema
let siguiente = 930001

async function limpiar() {
  const ids = (t: typeof presupuestos | typeof pedidos | typeof albaranes | typeof facturas) =>
    db.select({ id: t.id }).from(t).where(eq(t.serie, SERIE))
  await db.delete(cobros).where(inArray(cobros.facturaId, ids(facturas)))
  // Las facturas finales antes que las de anticipo, a las que restan.
  await db.delete(facturas).where(sql`${eq(facturas.serie, SERIE)} AND ${isNotNull(facturas.albaranId)}`)
  await db.delete(facturas).where(eq(facturas.serie, SERIE))
  await db.delete(cobros).where(inArray(cobros.albaranId, ids(albaranes)))
  await db.delete(cobros).where(inArray(cobros.pedidoId, ids(pedidos)))
  await db.delete(cobros).where(inArray(cobros.presupuestoId, ids(presupuestos)))
  for (const t of [albaranes, pedidos, presupuestos]) await db.delete(t).where(eq(t.serie, SERIE))
  await db.delete(schema.clientes).where(like(schema.clientes.codigo, 'QAANT%'))
}
beforeEach(async () => {
  await limpiar()
  await db.insert(schema.clientes).values([{ codigo: CLIENTE, nombre: 'Cliente QA' }, { codigo: 'QAANT2', nombre: 'Otro' }])
})
afterAll(async () => { await limpiar(); await db.$client.end({ timeout: 5 }) })

/** La línea de 1.603,05 € de la 260232. */
async function presupuesto(cambios: Partial<typeof presupuestos.$inferInsert> = {}) {
  const [p] = await db.insert(presupuestos).values({ numero: siguiente++, serie: SERIE, creadoPor: USUARIO, fecha: '2093-11-26',
    clienteCodigo: CLIENTE, obraTexto: 'CRISTALES', tarifa: 1, subtotal: '1603.05', baseImponible: '1603.05',
    cuotaIva: '336.64', total: '1939.69', ...cambios }).returning()
  await db.insert(schema.lineas).values({ presupuestoId: p!.id, orden: 1, tipo: 'ARTICULO', descripcion: 'Cristales QA',
    cantidad: '1', precioUnitario: '1603.05', total: '1603.05', pvpManual: true })
  return { tipo: 'presupuesto' as const, id: p!.id, numero: p!.numero }
}
const ok = (r: ResultadoEmision) => { if (!r.ok) throw new Error(r.mensaje); return r }
async function cobro(documento: DocumentoCobro, importe: string) {
  const antes = new Set((await leerCobros(db, documento)).cobros.map(c => c.id))
  expect(await apuntarCobro(db, { documento, fecha: '2093-12-03', importe }, USUARIO)).toEqual({ ok: true })
  return (await leerCobros(db, documento)).cobros.find(c => !antes.has(c.id))!.id
}
const anticipar = (cobroId: string, clienteCodigo?: string, fecha = '2093-12-03') =>
  facturarAnticipo(db, { cobroId, fecha, clienteCodigo }, USUARIO)
const pedido = (presupuestoId: string, clienteCodigo?: string) =>
  crearPedido(db, { presupuestoId, fecha: '2093-12-03', clienteCodigo }, USUARIO)
const albaran = (pedidoId: string) => crearAlbaranDePedido(db, { pedidoId, fecha: '2093-12-15' }, USUARIO)
const directo = (presupuestoId: string) => crearAlbaran(db, { presupuestoId, fecha: '2093-12-15' }, USUARIO)
const factura = (albaranId: string, clienteCodigo?: string) =>
  emitirFactura(db, { albaranId, fecha: '2093-12-15', clienteCodigo }, USUARIO)
const anadir = (pedidoId: string, cambios: Record<string, string> = {}) =>
  anadirLineaPedido(db, { pedidoId, descripcion: 'CRISTAL ARMADO', cantidad: '1', precio: '99', ...cambios }, USUARIO)
const lineasDe = (id: string) => db.select().from(facturasLineas).where(eq(facturasLineas.facturaId, id))
  .orderBy(asc(facturasLineas.orden))
const cabecera = async (id: string) => (await db.select().from(facturas).where(eq(facturas.id, id)))[0]!

describe('la cadena de la 260225 y la 260232', () => {
  it('factura el anticipo, lo resta con CAC −1 y no vuelve a restarlo del vencimiento', async () => {
    const p = await presupuesto()
    const apunte = await cobro(p, '969,85')
    const anticipo = ok(await anticipar(apunte))

    expect(await cabecera(anticipo.id)).toMatchObject({ albaranId: null, cobroAnticipoId: apunte,
      baseImponible: '801.53', cuotaIva: '168.32', total: '969.85', obra: 'CRISTALES' })
    expect((await lineasDe(anticipo.id)).map(l => [l.tipo, l.codigo, l.cantidad, l.total, l.descripcion])).toEqual([
      ['ANTICIPO', 'CAC', '1.00', '801.53',
        `COBRO A CUENTA SEGÚN Presupuesto, Nº ${p.numero},FECHA 26/11/2093, OBRA CRISTALES`]])
    expect(await leerCobros(db, { tipo: 'factura', id: anticipo.id }))
      .toMatchObject({ recibido: '0.00', vencimiento: { importe: '969.85' } })
    expect((await leerFactura(db, anticipo.id, USUARIO))!.origen).toMatchObject({ tipo: 'presupuesto', numero: p.numero })

    const ped = ok(await pedido(p.id))
    expect(await anadir(ped.id)).toEqual({ ok: true })
    expect((await leerPedido(db, ped.id, USUARIO))!.cabecera)
      .toMatchObject({ baseImponible: '1702.05', cuotaIva: '357.43', total: '2059.48' })
    const alb = ok(await albaran(ped.id))
    const fin = ok(await factura(alb.id))

    expect(await cabecera(fin.id)).toMatchObject({ subtotal: '900.52', baseImponible: '900.52', cuotaIva: '189.11',
      total: '1089.63' })
    const lineas = await lineasDe(fin.id)
    expect(lineas.map(l => [l.tipo, l.codigo, l.total])).toEqual([['NOTA', null, '0.00'], ['NOTA', null, '0.00'],
      ['ARTICULO', null, '1603.05'], ['ARTICULO', 'VARIOS', '99.00'], ['ANTICIPO', 'CAC', '-801.53']])
    expect(lineas.at(-1)).toMatchObject({ cantidad: '-1.00', anticipoFacturaId: anticipo.id,
      descripcion: `COBRO A CUENTA SEGÚN Factura de Venta, Nº ${anticipo.numero},FECHA 03/12/2093, OBRA CRISTALES` })
    expect(await leerCobros(db, { tipo: 'factura', id: fin.id }))
      .toMatchObject({ recibido: '969.85', vencimiento: { fecha: '2093-12-16', importe: '1089.63' } })

    for (const documento of [p, { tipo: 'pedido' as const, id: ped.id }, { tipo: 'factura' as const, id: fin.id }]) {
      expect((await leerCobros(db, documento)).cobros).toMatchObject(
        [{ anticipo: { numero: anticipo.numero }, facturable: false }])
    }
    expect((await listarFacturas(db, USUARIO)).find(f => f.id === anticipo.id)).toMatchObject({ origenId: null })
  })

  it('el cobro sin facturar sí rebaja el vencimiento, también uno apuntado después en la factura', async () => {
    const p = await presupuesto()
    const facturado = await cobro(p, '121')
    await cobro(p, '50')
    ok(await anticipar(facturado))
    const fin = ok(await factura(ok(await directo(p.id)).id))
    expect(await cabecera(fin.id)).toMatchObject({ baseImponible: '1503.05', total: '1818.69' })
    const doc = { tipo: 'factura' as const, id: fin.id }
    expect((await leerCobros(db, doc)).vencimiento?.importe).toBe('1768.69')
    await cobro(doc, '68,69')
    expect((await leerCobros(db, doc)).vencimiento?.importe).toBe('1700.00')
  })

  it('dos anticipos se restan los dos', async () => {
    const p = await presupuesto()
    const uno = ok(await anticipar(await cobro(p, '121')))
    const dos = ok(await anticipar(await cobro(p, '242')))
    const fin = ok(await factura(ok(await directo(p.id)).id))
    expect((await lineasDe(fin.id)).filter(l => l.tipo === 'ANTICIPO').map(l => [l.anticipoFacturaId, l.total]))
      .toEqual([[uno.id, '-100.00'], [dos.id, '-200.00']])
    expect((await cabecera(fin.id)).baseImponible).toBe('1303.05')
  })
})

describe('un anticipo se factura y se descuenta una sola vez', () => {
  it('rechaza repetirlo, eliminar el cobro, facturar una copia o uno que ya está en una factura', async () => {
    const p = await presupuesto()
    const apunte = await cobro(p, '121')
    const intentos = await Promise.all([anticipar(apunte), anticipar(apunte), anticipar(apunte)])
    expect(intentos.filter(r => r.ok)).toHaveLength(1)
    const { numero } = ok(intentos.find(r => r.ok)!)
    expect(await anticipar(apunte)).toEqual({ ok: false, mensaje: `El cobro ya está facturado en la factura ${numero}` })
    expect(await eliminarCobro(db, { documento: p, cobroId: apunte }, USUARIO))
      .toEqual({ ok: false, mensaje: `El cobro está facturado en la factura ${numero} y no se puede eliminar` })

    const sinFacturar = await cobro(p, '10')
    const alb = ok(await directo(p.id))
    const [copia] = (await leerCobros(db, { tipo: 'albaran', id: alb.id })).cobros
    expect(await anticipar(copia!.id)).toMatchObject({ ok: false, mensaje: expect.stringContaining('donde se apuntó') })
    const fin = ok(await factura(alb.id))
    expect(await anticipar(sinFacturar)).toEqual({ ok: false, mensaje: `El cobro ya está en la factura ${fin.numero}` })
    expect((await leerCobros(db, p)).cobros.every(c => !c.facturable)).toBe(true)
    const enFactura = await cobro({ tipo: 'factura', id: fin.id }, '5')
    expect(await anticipar(enFactura)).toMatchObject({ ok: false, mensaje: expect.stringContaining('en una factura') })
  })

  it('anticipo y factura del albarán a la vez: o se resta o se rechaza', async () => {
    for (let i = 0; i < 6; i++) {
      const p = await presupuesto()
      const apunte = await cobro(p, '121')
      const alb = ok(await directo(p.id))
      const [anticipo, fin] = await Promise.all([anticipar(apunte, undefined, '2093-12-15'), factura(alb.id)])
      const resta = (await lineasDe(ok(fin).id)).filter(l => l.tipo === 'ANTICIPO')
      expect(resta.map(l => l.anticipoFacturaId)).toEqual(anticipo.ok ? [anticipo.id] : [])
    }
  })

  it('la base lo impide aunque se salte el servicio', async () => {
    const restriccion = async (trabajo: PromiseLike<unknown>) =>
      diagnosticoPostgres(await Promise.resolve(trabajo).then(() => null, e => e))?.constraint_name
    const p = await presupuesto()
    const anticipo = ok(await anticipar(await cobro(p, '121')))
    const fin = ok(await factura(ok(await directo(p.id)).id))
    const { id: _id, ...copia } = await cabecera(anticipo.id)
    expect(await restriccion(db.insert(facturas).values({ ...copia, numero: 930099 }))).toBe('facturas_cobro_anticipo_uq')
    expect(await restriccion(db.insert(facturas).values({ ...copia, numero: 930099, cobroAnticipoId: null })))
      .toBe('facturas_origen_check')
    const linea = { facturaId: fin.id, orden: 20, tipo: 'ANTICIPO' as const, codigo: 'CAC', descripcion: 'x',
      cantidad: '-1', precioUnitario: '1', total: '-1' }
    expect(await restriccion(db.insert(facturasLineas).values({ ...linea, anticipoFacturaId: anticipo.id })))
      .toBe('facturas_lineas_anticipo_uq')
    for (const mala of [linea, { ...linea, cantidad: '1', anticipoFacturaId: anticipo.id }, { ...linea, codigo: null }])
      expect(await restriccion(db.insert(facturasLineas).values(mala))).toBe('facturas_lineas_check')
  })
})

describe('cuándo no se puede', () => {
  const siguienteFactura = async () =>
    ok(await anticipar(await cobro(await presupuesto(), '1'))).numero

  it('descuento general, anticipo mayor que la base o presupuesto anulado; no consumen número', async () => {
    const conDescuento = await presupuesto({ descuento: '5' })
    expect(await anticipar(await cobro(conDescuento, '121')))
      .toEqual({ ok: false, mensaje: 'Con anticipo facturado no se admite descuento general' })
    expect(await anticipar(await cobro(await presupuesto(), '5000')))
      .toEqual({ ok: false, mensaje: 'El anticipo supera la base imponible del documento' })
    const anulado = await presupuesto()
    const apunte = await cobro(anulado, '121')
    await db.update(presupuestos).set({ estado: 'ANULADO' }).where(eq(presupuestos.id, anulado.id))
    expect(await anticipar(apunte)).toEqual({ ok: false, mensaje: 'El presupuesto está ANULADO' })
    expect((await leerCobros(db, anulado)).cobros[0]!.facturable).toBe(false)
    expect(await siguienteFactura()).toBe(930001)
  })

  it('si el presupuesto cambia de IVA o gana descuento, no pasa a pedido ni a albarán', async () => {
    const p = await presupuesto()
    const { numero } = ok(await anticipar(await cobro(p, '121')))
    await db.update(presupuestos).set({ tipoIva: '10', cuotaIva: '160.31', total: '1763.36' })
      .where(eq(presupuestos.id, p.id))
    const mensaje = `El IVA no coincide con el de la factura de anticipo ${numero}`
    expect(await pedido(p.id)).toEqual({ ok: false, mensaje })
    expect(await directo(p.id)).toEqual({ ok: false, mensaje })
  })

  it('sin ficha pide cliente, y el pedido no puede elegir otro', async () => {
    const p = await presupuesto({ clienteCodigo: null, nombreLibre: 'Suelto' })
    const apunte = await cobro(p, '121')
    expect((await leerCobros(db, p)).sinCliente).toBe(true)
    expect(await anticipar(apunte)).toEqual({ ok: false, mensaje: 'Elige un cliente con ficha para facturar' })
    const { numero } = ok(await anticipar(apunte, CLIENTE))
    expect((await leerCobros(db, p)).sinCliente).toBe(false)
    expect(await pedido(p.id, 'QAANT2'))
      .toEqual({ ok: false, mensaje: `La factura de anticipo ${numero} es de otro cliente` })
    expect(await pedido(p.id, CLIENTE)).toMatchObject({ ok: true })
  })

  it('no admite una fecha anterior a la última factura de la serie', async () => {
    ok(await anticipar(await cobro(await presupuesto(), '121'), undefined, '2093-12-10'))
    expect(await anticipar(await cobro(await presupuesto(), '121'), undefined, '2093-12-09'))
      .toMatchObject({ ok: false, mensaje: expect.stringContaining('10/12/2093') })
  })

  it('el anticipo también se factura desde un cobro del pedido', async () => {
    const ped = ok(await pedido((await presupuesto()).id))
    const doc = { tipo: 'pedido' as const, id: ped.id }
    const anticipo = ok(await anticipar(await cobro(doc, '121')))
    expect((await lineasDe(anticipo.id))[0]!.descripcion).toContain(`Pedido, Nº ${ped.numero},`)
    expect((await leerFactura(db, anticipo.id, USUARIO))!.origen).toMatchObject({ tipo: 'pedido', numero: ped.numero })
    const fin = ok(await factura(ok(await albaran(ped.id)).id))
    expect((await cabecera(fin.id)).baseImponible).toBe('1503.05')
  })
})

describe('línea añadida en el pedido', () => {
  it('rechaza datos no válidos y cualquier alta después del albarán', async () => {
    const ped = ok(await pedido((await presupuesto()).id))
    const malas: Record<string, string>[] = [{ descripcion: ' ' }, { cantidad: '0' }, { precio: '-1' }, { precio: '1.234,5' }]
    for (const mala of malas) {
      expect((await anadir(ped.id, mala)).ok).toBe(false)
    }
    expect(await anadir(ped.id, { cantidad: '3', precio: '33,335' })).toEqual({ ok: true })
    expect((await leerPedido(db, ped.id, USUARIO))!.cabecera).toMatchObject({ baseImponible: '1703.06', total: '2060.70' })
    const alb = ok(await albaran(ped.id))
    expect(await anadir(ped.id)).toEqual({ ok: false, mensaje: `El pedido ya tiene el albarán ${alb.numero}` })
  })

  it('a la vez que el albarán: o se copia o se rechaza', async () => {
    for (let i = 0; i < 4; i++) {
      const ped = ok(await pedido((await presupuesto()).id))
      const [linea, alb] = await Promise.all([anadir(ped.id), albaran(ped.id)])
      const fin = ok(await factura(ok(alb).id))
      expect((await cabecera(fin.id)).baseImponible).toBe(linea.ok ? '1702.05' : '1603.05')
    }
  })
})
