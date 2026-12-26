import { and, asc, eq } from 'drizzle-orm'
import { schema } from '@aluminior/db'
import { recibidoACuenta, vencimientoFactura } from '@aluminior/core/facturacion'
import { documentoSiguiente, type Lector } from './documento-siguiente.ts'
import type { Db, Tx } from './tipos.ts'
import { esquemaCobro, esquemaEliminarCobro } from './validar.ts'

const { cobrosACuenta: cobros, facturasVencimientos: vencimientos, presupuestos, pedidos, albaranes, facturas } = schema

export type TipoDocumentoCobro = 'presupuesto' | 'pedido' | 'albaran' | 'factura'
export interface DocumentoCobro { readonly tipo: TipoDocumentoCobro; readonly id: string }
export type ResultadoCobro = { readonly ok: true } | { readonly ok: false; readonly mensaje: string }

const CLAVES = { presupuesto: 'presupuestoId', pedido: 'pedidoId', albaran: 'albaranId', factura: 'facturaId' } as const
const delDocumento = ({ tipo, id }: DocumentoCobro) => eq(cobros[CLAVES[tipo]], id)
const rechazo = (mensaje: string): ResultadoCobro => ({ ok: false, mensaje })

/** Motivo por el que el documento no admite cambios en sus cobros; null si los admite. */
async function motivoCerrado(lector: Lector, { tipo, id }: DocumentoCobro): Promise<string | null> {
  if (tipo === 'presupuesto') {
    const [p] = await lector.select({ estado: presupuestos.estado }).from(presupuestos).where(eq(presupuestos.id, id))
    if (!p) return 'El presupuesto no existe'
    if (p.estado === 'RECHAZADO' || p.estado === 'ANULADO') return `El presupuesto está ${p.estado}`
    const siguiente = await documentoSiguiente(lector, id)
    return siguiente ? `El presupuesto ya tiene el ${siguiente.nombre} ${siguiente.numero}` : null
  }
  if (tipo === 'pedido') {
    const [p] = await lector.select({ id: pedidos.id }).from(pedidos).where(eq(pedidos.id, id))
    if (!p) return 'El pedido no existe'
    const [a] = await lector.select({ numero: albaranes.numero }).from(albaranes).where(eq(albaranes.pedidoId, id))
    return a ? `El pedido ya tiene el albarán ${a.numero}` : null
  }
  if (tipo === 'albaran') {
    const [a] = await lector.select({ id: albaranes.id }).from(albaranes).where(eq(albaranes.id, id))
    if (!a) return 'El albarán no existe'
    const [f] = await lector.select({ numero: facturas.numero }).from(facturas).where(eq(facturas.albaranId, id))
    return f ? `El albarán ya está en la factura ${f.numero}` : null
  }
  const [f] = await lector.select({ id: facturas.id }).from(facturas).where(eq(facturas.id, id))
  return f ? null : 'La factura no existe'
}

/** El mismo bloqueo que toman el pedido, el albarán y la factura al copiar los cobros. */
async function bloquear(tx: Tx, { tipo, id }: DocumentoCobro) {
  const tabla = { presupuesto: presupuestos, pedido: pedidos, albaran: albaranes, factura: facturas }[tipo]
  await tx.select({ id: tabla.id }).from(tabla).where(eq(tabla.id, id)).for('update')
}

const importesDe = async (lector: Lector, documento: DocumentoCobro) =>
  (await lector.select({ importe: cobros.importe }).from(cobros).where(delDocumento(documento))).map(c => c.importe)

/** Crea o recalcula el único vencimiento de la factura. */
export async function guardarVencimiento(tx: Tx, facturaId: string) {
  const [f] = await tx.select({ fecha: facturas.fecha, total: facturas.total }).from(facturas)
    .where(eq(facturas.id, facturaId))
  const vencimiento = vencimientoFactura(f!, await importesDe(tx, { tipo: 'factura', id: facturaId }))
  await tx.insert(vencimientos).values({ facturaId, orden: 1, ...vencimiento })
    .onConflictDoUpdate({ target: [vencimientos.facturaId, vencimientos.orden], set: vencimiento })
}

/** Copia los apuntes al documento siguiente, con su fecha, importe y origen. */
export async function copiarCobros(tx: Tx, origen: DocumentoCobro, destino: DocumentoCobro, usuario: string) {
  const filas = await tx.select().from(cobros).where(delDocumento(origen))
  if (!filas.length) return
  await tx.insert(cobros).values(filas.map(({ id, fecha, importe }) =>
    ({ [CLAVES[destino.tipo]]: destino.id, fecha, importe, origenId: id, creadoPor: usuario })))
}

export async function apuntarCobro(db: Db, entrada: unknown, usuario: string): Promise<ResultadoCobro> {
  const validada = esquemaCobro.safeParse(entrada)
  if (!validada.success) return rechazo(validada.error.issues[0]!.message)
  const { documento, fecha, importe } = validada.data
  return db.transaction(async tx => {
    await bloquear(tx, documento)
    const cerrado = await motivoCerrado(tx, documento)
    if (cerrado) return rechazo(cerrado)
    await tx.insert(cobros).values({ [CLAVES[documento.tipo]]: documento.id, fecha, importe, creadoPor: usuario })
    if (documento.tipo === 'factura') await guardarVencimiento(tx, documento.id)
    return { ok: true }
  })
}

export async function eliminarCobro(db: Db, entrada: unknown): Promise<ResultadoCobro> {
  const validada = esquemaEliminarCobro.safeParse(entrada)
  if (!validada.success) return rechazo(validada.error.issues[0]!.message)
  const { documento, cobroId } = validada.data
  return db.transaction(async tx => {
    await bloquear(tx, documento)
    const cerrado = await motivoCerrado(tx, documento)
    if (cerrado) return rechazo(cerrado)
    const [cobro] = await tx.select({ origenId: cobros.origenId }).from(cobros)
      .where(and(eq(cobros.id, cobroId), delDocumento(documento)))
    if (!cobro) return rechazo('El cobro no existe o ya se ha eliminado')
    if (cobro.origenId) return rechazo('El cobro viene del documento anterior y no se puede eliminar')
    await tx.delete(cobros).where(eq(cobros.id, cobroId))
    if (documento.tipo === 'factura') await guardarVencimiento(tx, documento.id)
    return { ok: true }
  })
}

export async function leerCobros(db: Lector, documento: DocumentoCobro) {
  const [filas, cerrado, [vencimiento]] = await Promise.all([
    db.select({ id: cobros.id, fecha: cobros.fecha, importe: cobros.importe, origenId: cobros.origenId })
      .from(cobros).where(delDocumento(documento)).orderBy(asc(cobros.fecha), asc(cobros.creadoEn), asc(cobros.id)),
    motivoCerrado(db, documento),
    documento.tipo === 'factura' ? db.select({ fecha: vencimientos.fecha, importe: vencimientos.importe })
      .from(vencimientos).where(eq(vencimientos.facturaId, documento.id)).orderBy(asc(vencimientos.orden)).limit(1) : [],
  ])
  return { cobros: filas.map(({ origenId, ...c }) => ({ ...c, copiado: origenId !== null })),
    recibido: recibidoACuenta(filas.map(c => c.importe)), vencimiento: vencimiento ?? null, editable: cerrado === null }
}
