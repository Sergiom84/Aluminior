/**
 * La cadena de copias de un cobro y las facturas de anticipo que salen de ella.
 * El anticipo se factura sobre el apunte original; cada copia se reconoce
 * subiendo por `origen_id`.
 */
import { asc, eq, inArray, sql } from 'drizzle-orm'
import { schema, type crearDb } from '@aluminior/db'
import type { DocumentoCobro } from './cobros.ts'
import type { Tx } from './tipos.ts'

const { cobrosACuenta: cobros, facturas, presupuestos, pedidos, albaranes } = schema

export type Consulta = Pick<ReturnType<typeof crearDb>, 'select' | 'execute'>

const CLAVES = { presupuesto: 'presupuestoId', pedido: 'pedidoId', albaran: 'albaranId', factura: 'facturaId' } as const
export const claveDocumento = (tipo: DocumentoCobro['tipo']) => CLAVES[tipo]
export const delDocumento = ({ tipo, id }: DocumentoCobro) => eq(cobros[CLAVES[tipo]], id)

/** Apunte original de cada cobro del documento. */
async function originalesDe(lector: Consulta, documento: DocumentoCobro) {
  const filas = await lector.execute<{ cobro_id: string; original_id: string }>(sql`
    WITH RECURSIVE cadena(cobro_id, id, origen_id) AS (
      SELECT id, id, origen_id FROM ${cobros} WHERE ${delDocumento(documento)}
      UNION ALL
      SELECT c.cobro_id, o.id, o.origen_id FROM cadena c JOIN ${cobros} o ON o.id = c.origen_id
    )
    SELECT cobro_id, id AS original_id FROM cadena WHERE origen_id IS NULL`)
  return [...filas].map(f => ({ cobroId: f.cobro_id, originalId: f.original_id }))
}

/** Facturas de anticipo de los cobros del documento, con el cobro suyo al que corresponde cada una. */
export async function anticiposDe(lector: Consulta, documento: DocumentoCobro) {
  const originales = await originalesDe(lector, documento)
  if (!originales.length) return []
  const filas = await lector.select({ id: facturas.id, serie: facturas.serie, numero: facturas.numero,
    fecha: facturas.fecha, obra: facturas.obra, baseImponible: facturas.baseImponible, tipoIva: facturas.tipoIva,
    clienteCodigo: facturas.clienteCodigo, cobroAnticipoId: facturas.cobroAnticipoId })
    .from(facturas).where(inArray(facturas.cobroAnticipoId, originales.map(o => o.originalId)))
    .orderBy(asc(facturas.serie), asc(facturas.numero))
  return filas.map(f => ({ ...f, cobroId: originales.find(o => o.originalId === f.cobroAnticipoId)!.cobroId }))
}

/** Impide que el anticipo se facture mientras otra transacción copia esos cobros a la factura final. */
export async function bloquearOriginales(tx: Tx, documento: DocumentoCobro) {
  const ids = (await originalesDe(tx, documento)).map(o => o.originalId)
  if (ids.length) await tx.select({ id: cobros.id }).from(cobros).where(inArray(cobros.id, ids))
    .orderBy(asc(cobros.id)).for('update')
}

/** Número de la factura en la que ya está el apunte o una de sus copias. */
export async function facturasConCopia(lector: Consulta, originales: readonly string[]) {
  if (!originales.length) return new Map<string, number>()
  const filas = await lector.execute<{ original_id: string; numero: number }>(sql`
    WITH RECURSIVE copias(original_id, id, factura_id) AS (
      SELECT id, id, factura_id FROM ${cobros} WHERE ${inArray(cobros.id, [...originales])}
      UNION ALL
      SELECT p.original_id, c.id, c.factura_id FROM copias p JOIN ${cobros} c ON c.origen_id = p.id
    )
    SELECT p.original_id, f.numero FROM copias p JOIN ${facturas} f ON f.id = p.factura_id`)
  return new Map([...filas].map(f => [f.original_id, Number(f.numero)]))
}

/** Cliente con ficha ya fijado en algún documento de la cadena. */
export async function clienteDeCadena(lector: Consulta, { tipo, id }: DocumentoCobro): Promise<string | null> {
  if (tipo === 'factura') return null
  if (tipo === 'presupuesto') {
    const [p] = await lector.select({ codigo: presupuestos.clienteCodigo }).from(presupuestos)
      .where(eq(presupuestos.id, id))
    if (p?.codigo) return p.codigo
    const [pedido] = await lector.select({ codigo: pedidos.clienteCodigo }).from(pedidos)
      .where(eq(pedidos.presupuestoId, id))
    if (pedido?.codigo) return pedido.codigo
    const [albaran] = await lector.select({ codigo: albaranes.clienteCodigo }).from(albaranes)
      .where(eq(albaranes.presupuestoId, id))
    return albaran?.codigo ?? null
  }
  const tabla = tipo === 'pedido' ? pedidos : albaranes
  const [fila] = await lector.select({ codigo: tabla.clienteCodigo }).from(tabla).where(eq(tabla.id, id))
  return fila?.codigo ?? null
}
