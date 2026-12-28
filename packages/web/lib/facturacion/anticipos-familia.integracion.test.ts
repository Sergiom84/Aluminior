/** Anticipo facturado y revisiones o copias del presupuesto, contra PostgreSQL efímero. Serie propia. */
import { afterAll, beforeEach, describe, expect, it } from 'vitest'
import { eq, inArray, isNotNull, sql } from 'drizzle-orm'
import { crearDb, schema } from '@aluminior/db'
import { urlDePruebasValidada } from '@aluminior/db/pruebas'
import {
  copiarPresupuesto, MAPA_VACIO, OPCIONES_COPIA_IDENTICA, type EstrategiaDestino,
} from '../../app/dashboard/presupuestos/_lib/copia/index.ts'
import {
  apuntarCobro, crearAlbaran, crearAlbaranDePedido, crearPedido, emitirFactura, facturarAnticipo, leerCobros,
  type DocumentoCobro, type ResultadoEmision,
} from './index.ts'

const db = crearDb(urlDePruebasValidada(process.env.TEST_DATABASE_URL))
const SERIE = 'QA-FAM'
const CLIENTE = 'QAFAM1'
const USUARIO = 'qa@aluminior'
const { cobrosACuenta: cobros, presupuestos, pedidos, albaranes, facturas } = schema
let siguiente = 940001

async function limpiar() {
  const ids = (t: typeof presupuestos | typeof pedidos | typeof albaranes | typeof facturas) =>
    db.select({ id: t.id }).from(t).where(eq(t.serie, SERIE))
  await db.delete(cobros).where(inArray(cobros.facturaId, ids(facturas)))
  await db.delete(facturas).where(sql`${eq(facturas.serie, SERIE)} AND ${isNotNull(facturas.albaranId)}`)
  await db.delete(facturas).where(eq(facturas.serie, SERIE))
  await db.delete(cobros).where(inArray(cobros.albaranId, ids(albaranes)))
  await db.delete(cobros).where(inArray(cobros.pedidoId, ids(pedidos)))
  await db.delete(cobros).where(inArray(cobros.presupuestoId, ids(presupuestos)))
  for (const t of [albaranes, pedidos, presupuestos]) await db.delete(t).where(eq(t.serie, SERIE))
  await db.delete(schema.clientes).where(eq(schema.clientes.codigo, CLIENTE))
}
beforeEach(async () => {
  await limpiar()
  await db.insert(schema.clientes).values({ codigo: CLIENTE, nombre: 'Cliente QA' })
})
afterAll(async () => { await limpiar(); await db.$client.end({ timeout: 5 }) })

async function presupuesto() {
  const [p] = await db.insert(presupuestos).values({ numero: siguiente++, serie: SERIE, creadoPor: USUARIO, fecha: '2094-11-26',
    clienteCodigo: CLIENTE, obraTexto: 'CRISTALES', tarifa: 1, subtotal: '1000', baseImponible: '1000',
    cuotaIva: '210', total: '1210' }).returning()
  await db.insert(schema.lineas).values({ presupuestoId: p!.id, orden: 1, tipo: 'ARTICULO', descripcion: 'Cristales QA',
    cantidad: '1', precioUnitario: '1000', total: '1000', pvpManual: true })
  return { tipo: 'presupuesto' as const, id: p!.id }
}
async function copiar({ id }: { id: string }, estrategia: EstrategiaDestino) {
  const r = await copiarPresupuesto(db, { presupuestoId: id, destino: { estrategia },
    opciones: { ...OPCIONES_COPIA_IDENTICA, mapa: MAPA_VACIO }, creadoPor: USUARIO, fecha: '2094-11-27' })
  if (!r.ok) throw new Error(r.errores.join())
  return { tipo: 'presupuesto' as const, id: r.presupuestoId }
}
const revisar = (p: { id: string }) => copiar(p, 'MISMO_NUMERO_NUEVA_REVISION')
const duplicar = (p: { id: string }) => copiar(p, 'NUEVO_NUMERO')

const ok = (r: ResultadoEmision) => { if (!r.ok) throw new Error(r.mensaje); return r }
async function cobro(documento: DocumentoCobro) {
  expect(await apuntarCobro(db, { documento, fecha: '2094-12-03', importe: '121' }, USUARIO)).toEqual({ ok: true })
  return (await leerCobros(db, documento)).cobros.at(-1)!.id
}
const anticipar = (cobroId: string) => facturarAnticipo(db, { cobroId, fecha: '2094-12-03' }, USUARIO)
const pedido = (p: { id: string }) => crearPedido(db, { presupuestoId: p.id, fecha: '2094-12-03' }, USUARIO)
const directo = (p: { id: string }) => crearAlbaran(db, { presupuestoId: p.id, fecha: '2094-12-15' }, USUARIO)
const factura = (albaranId: string) => emitirFactura(db, { albaranId, fecha: '2094-12-15' }, USUARIO)

const rechazo = (numero: number) => ({ ok: false, mensaje:
  expect.stringContaining(`tiene el anticipo facturado en la factura ${numero}`) })

describe('con un anticipo facturado, el trabajo sigue en su presupuesto', () => {
  it('ni la revisión ni la copia, ni la copia de la revisión, pasan a pedido, albarán o anticipo', async () => {
    const original = await presupuesto()
    const revisionPrevia = await revisar(original)
    const { numero } = ok(await anticipar(await cobro(original)))

    for (const otro of [revisionPrevia, await revisar(original), await duplicar(original), await duplicar(revisionPrevia)]) {
      expect(await pedido(otro)).toEqual(rechazo(numero))
      expect(await directo(otro)).toEqual(rechazo(numero))
      expect(await anticipar(await cobro(otro))).toEqual(rechazo(numero))
    }
    expect((await factura(ok(await directo(original)).id)).ok).toBe(true)
  })

  it('bloquea el albarán y la factura de una copia que ya estaba en pedido o albarán', async () => {
    const original = await presupuesto()
    const alb = ok(await directo(await duplicar(original)))
    const ped = ok(await pedido(await duplicar(original)))
    const { numero } = ok(await anticipar(await cobro(original)))
    expect(await factura(alb.id)).toEqual(rechazo(numero))
    expect(await crearAlbaranDePedido(db, { pedidoId: ped.id, fecha: '2094-12-15' }, USUARIO))
      .toEqual(rechazo(numero))
  })

  it('vale también con el cobro apuntado en el pedido', async () => {
    const original = await presupuesto()
    const revision = await revisar(original)
    const ped = ok(await pedido(original))
    const { numero } = ok(await anticipar(await cobro({ tipo: 'pedido', id: ped.id })))
    expect(await pedido(revision)).toEqual(rechazo(numero))
    const alb = ok(await crearAlbaranDePedido(db, { pedidoId: ped.id, fecha: '2094-12-15' }, USUARIO))
    expect((await factura(alb.id)).ok).toBe(true)
  })

  it('el anticipo de una copia no bloquea al presupuesto del que salió', async () => {
    const original = await presupuesto()
    ok(await anticipar(await cobro(await duplicar(original))))
    expect((await factura(ok(await directo(original)).id)).ok).toBe(true)
  })

  it('no factura el anticipo si otra revisión ya tiene pedido', async () => {
    const original = await presupuesto()
    const apunte = await cobro(original)
    const ped = ok(await pedido(await revisar(original)))
    expect(await anticipar(apunte)).toEqual({ ok: false,
      mensaje: `La revisión 1 de este presupuesto ya tiene el pedido ${ped.numero}` })
  })

  it('dos revisiones a la vez: solo una factura el anticipo', async () => {
    for (let i = 0; i < 4; i++) {
      const original = await presupuesto()
      const revision = await revisar(original)
      const apuntes = [await cobro(original), await cobro(revision)]
      const intentos = await Promise.all(apuntes.map(anticipar))
      expect(intentos.filter(r => r.ok)).toHaveLength(1)
    }
  })
})
