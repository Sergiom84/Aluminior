/** Pedido entre presupuesto y albarán (F3) contra PostgreSQL efímero. Serie propia. */
import { afterAll, beforeEach, describe, expect, it } from 'vitest'
import { asc, eq, inArray, like } from 'drizzle-orm'
import { crearDb, diagnosticoPostgres, schema } from '@aluminior/db'
import { urlDePruebasValidada } from '@aluminior/db/pruebas'
import {
  apuntarCobro, crearAlbaran, crearAlbaranDePedido, crearPedido, eliminarCobro, emitirFactura, leerAlbaran, leerCobros,
  leerPedido, type DocumentoCobro, type ResultadoEmision,
} from './index.ts'

const db = crearDb(urlDePruebasValidada(process.env.TEST_DATABASE_URL))
const SERIE = 'QA-PED'
const CLIENTE = 'QAPED1'
const USUARIO = 'qa@aluminior'
const { cobrosACuenta: cobros, presupuestos, pedidos, pedidosLineas, albaranes, albaranesLineas, facturas, facturasLineas } = schema
let siguiente = 940001

async function limpiar() {
  const ids = (t: typeof presupuestos | typeof pedidos | typeof albaranes | typeof facturas) =>
    db.select({ id: t.id }).from(t).where(eq(t.serie, SERIE))
  // De la última copia al original: la clave ajena impide el orden contrario.
  await db.delete(cobros).where(inArray(cobros.facturaId, ids(facturas)))
  await db.delete(cobros).where(inArray(cobros.albaranId, ids(albaranes)))
  await db.delete(cobros).where(inArray(cobros.pedidoId, ids(pedidos)))
  await db.delete(cobros).where(inArray(cobros.presupuestoId, ids(presupuestos)))
  for (const t of [facturas, albaranes, pedidos, presupuestos]) await db.delete(t).where(eq(t.serie, SERIE))
  await db.delete(schema.clientes).where(like(schema.clientes.codigo, 'QAPED%'))
}
beforeEach(async () => {
  await limpiar()
  await db.insert(schema.clientes).values({ codigo: CLIENTE, nombre: 'Cliente QA', nif: 'QA-NIF' })
})
afterAll(async () => { await limpiar(); await db.$client.end({ timeout: 5 }) })

/** Importes de la 260227. */
async function presupuesto(cambios: Partial<typeof presupuestos.$inferInsert> = {}, valorada = true) {
  const [p] = await db.insert(presupuestos).values({ numero: siguiente++, serie: SERIE, creadoPor: USUARIO, fecha: '2094-11-19',
    clienteCodigo: CLIENTE, obraTexto: 'Obra QA', tarifa: 1, subtotal: '612.09', baseImponible: '612.09',
    cuotaIva: '128.54', total: '740.63', ...cambios }).returning()
  await db.insert(schema.lineas).values([
    { presupuestoId: p!.id, orden: 1, tipo: 'ARTICULO', descripcion: 'Persiana QA', cantidad: '1', anchoMm: 1760,
      altoMm: 1825, precioUnitario: '462.09', total: '462.09' },
    { presupuestoId: p!.id, orden: 2, tipo: 'ARTICULO', descripcion: 'Motor QA', cantidad: '1', pvpManual: true,
      precioUnitario: valorada ? '150' : null, total: valorada ? '150' : null, valoracionCompleta: valorada },
  ])
  return p!.id
}
const pedido = (presupuestoId: string, fecha = '2094-11-24', clienteCodigo?: string) =>
  crearPedido(db, { presupuestoId, fecha, clienteCodigo }, USUARIO)
const albaran = (pedidoId: string, fecha = '2094-12-09') => crearAlbaranDePedido(db, { pedidoId, fecha }, USUARIO)
const factura = (albaranId: string, fecha = '2094-12-09') => emitirFactura(db, { albaranId, fecha }, USUARIO)
const ok = (r: ResultadoEmision) => { if (!r.ok) throw new Error(r.mensaje); return r }
const apuntar = (documento: DocumentoCobro, importe: string, fecha: string) =>
  apuntarCobro(db, { documento, fecha, importe }, USUARIO)

describe('presupuesto → pedido → albarán → factura', () => {
  it('repite la cadena de la 260227: importes, notas, cobros y vencimiento', async () => {
    const id = await presupuesto()
    await apuntar({ tipo: 'presupuesto', id }, '370,32', '2094-11-24')
    const p = ok(await pedido(id))
    const a = ok(await albaran(p.id))
    const f = ok(await factura(a.id))
    await apuntar({ tipo: 'factura', id: f.id }, '370,32', '2094-12-10')

    for (const [tabla, doc] of [[pedidos, p], [albaranes, a], [facturas, f]] as const) {
      const [cabecera] = await db.select().from(tabla).where(eq(tabla.id, doc.id))
      expect(cabecera).toMatchObject({ numero: 940001, clienteCodigo: CLIENTE, clienteNif: 'QA-NIF', obra: 'Obra QA',
        baseImponible: '612.09', cuotaIva: '128.54', total: '740.63' })
    }
    const lineas = await db.select().from(facturasLineas).where(eq(facturasLineas.facturaId, f.id)).orderBy(asc(facturasLineas.orden))
    expect(lineas.map(l => [l.tipo, l.total, l.pvpManual])).toEqual([
      ['NOTA', '0.00', false], ['NOTA', '0.00', false], ['ARTICULO', '462.09', false], ['ARTICULO', '150.00', true]])
    expect(lineas[0]!.descripcion).toBe('Pedido Nº 940001  Fecha: 24/11/2094   Ref/Obra: Obra QA')
    expect(lineas[1]!.descripcion).toMatch(/^Presupuesto Nº 94\d{4} Rev\. 0 {2}Fecha: 19\/11\/2094 {3}Ref\/Obra: Obra QA$/)

    for (const tipo of ['pedido', 'albaran'] as const) {
      const leidos = await leerCobros(db, { tipo, id: tipo === 'pedido' ? p.id : a.id })
      expect(leidos.cobros.map(c => [c.fecha, c.importe, c.copiado])).toEqual([['2094-11-24', '370.32', true]])
    }
    expect(await leerCobros(db, { tipo: 'factura', id: f.id }))
      .toMatchObject({ recibido: '740.64', vencimiento: { fecha: '2094-12-10', importe: '-0.01' } })
    expect((await db.select().from(presupuestos).where(eq(presupuestos.id, id)))[0]!.estado).toBe('ACEPTADO')
    expect((await leerPedido(db, p.id, USUARIO))?.albaran?.numero).toBe(940001)
    expect((await leerAlbaran(db, a.id, USUARIO))?.pedido?.numero).toBe(940001)
  })

  it('el albarán copia el pedido, aunque después cambien el presupuesto o el cliente', async () => {
    const id = await presupuesto()
    const p = ok(await pedido(id))
    await db.update(presupuestos).set({ obraTexto: 'Otra', total: '1' }).where(eq(presupuestos.id, id))
    await db.update(schema.lineas).set({ descripcion: 'Otra', total: '1' }).where(eq(schema.lineas.presupuestoId, id))
    await db.update(schema.clientes).set({ nombre: 'Otro' }).where(eq(schema.clientes.codigo, CLIENTE))
    const a = ok(await albaran(p.id))
    const { cabecera, lineas } = (await leerAlbaran(db, a.id, USUARIO))!
    expect(cabecera).toMatchObject({ obra: 'Obra QA', clienteNombre: 'Cliente QA', total: '740.63' })
    expect(lineas.map(l => l.descripcion).slice(2)).toEqual(['Persiana QA', 'Motor QA'])
    expect(lineas.slice(1).every(l => l.lineaPedidoId !== null)).toBe(true)
  })

  it('una línea sin valorar impide el pedido, no consume número y no acepta el presupuesto', async () => {
    const id = await presupuesto({}, false)
    expect(await pedido(id)).toEqual({ ok: false, mensaje: 'Hay líneas sin valorar: 2' })
    expect((await db.select().from(presupuestos).where(eq(presupuestos.id, id)))[0]!.estado).toBe('PENDIENTE')
    expect(await pedido(await presupuesto())).toMatchObject({ numero: 940001 })
  })
})

describe('un solo camino y un solo documento', () => {
  it('con pedido no hay albarán directo, y con albarán directo no hay pedido', async () => {
    const [uno, dos] = [await presupuesto(), await presupuesto()]
    ok(await pedido(uno))
    expect(await crearAlbaran(db, { presupuestoId: uno, fecha: '2094-12-09' }, USUARIO))
      .toEqual({ ok: false, mensaje: 'El presupuesto ya tiene el pedido 940001' })
    ok(await crearAlbaran(db, { presupuestoId: dos, fecha: '2094-12-09' }, USUARIO))
    expect(await pedido(dos)).toEqual({ ok: false, mensaje: 'El presupuesto ya tiene el albarán 940001' })
  })

  it('pedido y albarán directo a la vez: sólo entra uno', async () => {
    for (let i = 0; i < 4; i++) {
      const id = await presupuesto()
      const r = await Promise.all([pedido(id), crearAlbaran(db, { presupuestoId: id, fecha: '2094-12-09' }, USUARIO)])
      expect(r.filter(x => x.ok)).toHaveLength(1)
    }
  })

  it('altas simultáneas: un pedido por presupuesto, un albarán por pedido y números seguidos', async () => {
    const id = await presupuesto()
    const repetidos = await Promise.all([pedido(id), pedido(id), pedido(id)])
    expect(repetidos.filter(r => r.ok)).toHaveLength(1)
    const p = ok(repetidos.find(r => r.ok)!)
    const repetidosAlb = await Promise.all([albaran(p.id), albaran(p.id)])
    expect(repetidosAlb.filter(r => r.ok)).toHaveLength(1)
    expect(repetidosAlb.find(r => !r.ok)).toMatchObject({ mensaje: 'El pedido ya tiene el albarán 940001' })
    const ids = await Promise.all(Array.from({ length: 5 }, () => presupuesto()))
    expect((await Promise.all(ids.map(x => pedido(x)))).map(r => r.ok && r.numero).sort())
      .toEqual([940002, 940003, 940004, 940005, 940006])
  })
})

describe('fechas y cliente', () => {
  it('los pedidos no siguen orden de fechas, pero el albarán no precede a su pedido', async () => {
    const p = ok(await pedido(await presupuesto(), '2094-12-03'))
    expect(await pedido(await presupuesto(), '2094-11-24')).toMatchObject({ numero: 940002 })
    expect(await albaran(p.id, '2094-12-02'))
      .toEqual({ ok: false, mensaje: 'El albarán no puede ser anterior al pedido (03/12/2094)' })
    expect(await albaran(p.id, '2094-12-03')).toMatchObject({ ok: true })
  })

  it('sin ficha en el presupuesto, el cliente elegido en el pedido llega a la factura', async () => {
    const sinFicha = { clienteCodigo: null, nombreLibre: 'Nombre suelto' }
    expect(await pedido(await presupuesto(sinFicha), undefined, 'NOEXISTE')).toEqual({ ok: false, mensaje: 'El cliente no existe' })
    const p = ok(await pedido(await presupuesto(sinFicha), undefined, CLIENTE))
    const f = ok(await factura(ok(await albaran(p.id)).id))
    expect((await db.select().from(facturas).where(eq(facturas.id, f.id)))[0]).toMatchObject({ clienteCodigo: CLIENTE })
    const suelto = ok(await pedido(await presupuesto(sinFicha)))
    expect((await leerPedido(db, suelto.id, USUARIO))!.cabecera).toMatchObject({ clienteCodigo: null, clienteNombre: 'Nombre suelto' })
  })

  it('el cliente del presupuesto manda sobre el elegido', async () => {
    await db.insert(schema.clientes).values({ codigo: 'QAPED2', nombre: 'Otro' })
    const p = ok(await pedido(await presupuesto(), undefined, 'QAPED2'))
    expect((await leerPedido(db, p.id, USUARIO))!.cabecera.clienteCodigo).toBe(CLIENTE)
  })
})

describe('cobros del pedido', () => {
  it('se apuntan en el pedido, llegan a la factura y se cierran al pasar a albarán', async () => {
    const id = await presupuesto()
    const p = ok(await pedido(id))
    const doc: DocumentoCobro = { tipo: 'pedido', id: p.id }
    expect(await apuntar({ tipo: 'presupuesto', id }, '5', '2094-11-25'))
      .toEqual({ ok: false, mensaje: 'El presupuesto ya tiene el pedido 940001' })
    expect(await apuntar(doc, '100', '2094-11-25')).toEqual({ ok: true })
    expect(await apuntar(doc, '7', '2094-11-25')).toEqual({ ok: true })
    const siete = (await leerCobros(db, doc)).cobros.find(c => c.importe === '7.00')!
    expect(await eliminarCobro(db, { documento: doc, cobroId: siete.id }, USUARIO)).toEqual({ ok: true })
    const f = ok(await factura(ok(await albaran(p.id)).id))
    expect(await leerCobros(db, { tipo: 'factura', id: f.id })).toMatchObject({ recibido: '100.00', vencimiento: { importe: '640.63' } })
    expect(await apuntar(doc, '5', '2094-12-14')).toEqual({ ok: false, mensaje: 'El pedido ya tiene el albarán 940001' })
    expect((await leerCobros(db, doc)).editable).toBe(false)
  })

  it('un cobro simultáneo al albarán se copia o se rechaza, nunca se pierde', async () => {
    const p = ok(await pedido(await presupuesto()))
    const [cobro, a] = await Promise.all([apuntar({ tipo: 'pedido', id: p.id }, '50', '2094-11-25'), albaran(p.id)])
    expect((await leerCobros(db, { tipo: 'albaran', id: ok(a).id })).recibido).toBe(cobro.ok ? '50.00' : '0.00')
  })
})

describe('la base lo impide aunque se salte el servicio', () => {
  const restriccion = async (trabajo: PromiseLike<unknown>) =>
    diagnosticoPostgres(await Promise.resolve(trabajo).then(() => null, e => e))?.constraint_name

  it('segundo pedido, segundo albarán y pedido de otro presupuesto', async () => {
    const [uno, otro] = [await presupuesto(), await presupuesto()]
    const p = ok(await pedido(uno))
    const { id: _p, ...copiaPedido } = (await leerPedido(db, p.id, USUARIO))!.cabecera
    expect(await restriccion(db.insert(pedidos).values({ ...copiaPedido, numero: 940099 }))).toBe('pedidos_presupuesto_uq')
    const a = ok(await albaran(p.id))
    const { id: _a, ...copia } = (await leerAlbaran(db, a.id, USUARIO))!.cabecera
    expect(await restriccion(db.insert(albaranes).values({ ...copia, numero: 940099, presupuestoId: otro })))
      .toBe('albaranes_pedido_uq')
    const q = ok(await pedido(await presupuesto()))
    expect(await restriccion(db.insert(albaranes).values({ ...copia, numero: 940099, presupuestoId: otro, pedidoId: q.id })))
      .toBe('albaranes_pedido_presupuesto_fk')
  })

  it('líneas sin origen, cobro de dos documentos y borrado con documentos detrás', async () => {
    const id = await presupuesto()
    const p = ok(await pedido(id))
    const a = ok(await albaran(p.id))
    expect(await restriccion(db.insert(pedidosLineas).values({ pedidoId: p.id, orden: 9, tipo: 'ARTICULO', descripcion: 'x',
      cantidad: '1', precioUnitario: '1', total: '1' }))).toBe('pedidos_lineas_check')
    expect(await restriccion(db.insert(cobros).values({ pedidoId: p.id, albaranId: a.id, fecha: '2094-12-09', importe: '1' })))
      .toBe('cobros_a_cuenta_documento_check')
    for (const borrar of [db.delete(presupuestos).where(eq(presupuestos.id, id)), db.delete(pedidos).where(eq(pedidos.id, p.id))])
      expect(diagnosticoPostgres(await borrar.then(() => null, e => e))?.code).toMatch(/^2350[13]$/)
    expect(await db.select().from(albaranesLineas).where(eq(albaranesLineas.albaranId, a.id))).toHaveLength(4)
  })
})
