/**
 * Revisiones y copias de un presupuesto con anticipo facturado (F4). Los cobros
 * no pasan a ellas, así que facturarlas cobraría dos veces el anticipo.
 *
 * Familia de un presupuesto: sus revisiones (mismo número y serie) y aquellos
 * de los que se copió, con sus revisiones. Las copias que salen de él no
 * entran: su anticipo no le afecta.
 */
import { eq, inArray, or, sql } from 'drizzle-orm'
import { schema } from '@aluminior/db'
import type { DocumentoCobro } from './cobros.ts'
import { documentoSiguiente } from './documento-siguiente.ts'
import type { Tx } from './tipos.ts'

const { cobrosACuenta: cobros, facturas, presupuestos, pedidos, albaranes } = schema

export async function presupuestoDe(tx: Tx, { tipo, id }: DocumentoCobro): Promise<string | null> {
  if (tipo === 'presupuesto') return id
  if (tipo === 'factura') return null
  const tabla = tipo === 'pedido' ? pedidos : albaranes
  const [fila] = await tx.select({ presupuestoId: tabla.presupuestoId }).from(tabla).where(eq(tabla.id, id))
  return fila?.presupuestoId ?? null
}

/** El más antiguo primero. */
async function familiaDe(tx: Tx, presupuestoId: string) {
  const filas = await tx.execute<{ id: string; serie: string; numero: number; revision: number }>(sql`
    WITH RECURSIVE familia(id, serie, numero, revision, copiado_de_id, creado_en) AS (
      SELECT id, serie, numero, revision, copiado_de_id, creado_en FROM ${presupuestos}
        WHERE id = ${presupuestoId}
      UNION
      SELECT p.id, p.serie, p.numero, p.revision, p.copiado_de_id, p.creado_en FROM familia f
        JOIN ${presupuestos} p ON p.id = f.copiado_de_id OR (p.serie = f.serie AND p.numero = f.numero)
    )
    SELECT id, serie, numero, revision FROM familia ORDER BY creado_en, id`)
  return [...filas]
}

/**
 * Motivo por el que el presupuesto no puede seguir hacia la factura: otro de su
 * familia tiene el anticipo. Bloquea la familia hasta el final de la
 * transacción, así que se llama antes de bloquear ningún cobro.
 */
export async function motivoAnticipoAjeno(tx: Tx, presupuestoId: string | null): Promise<string | null> {
  if (!presupuestoId) return null
  const familia = await familiaDe(tx, presupuestoId)
  if (!familia.length) return null
  await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext('anticipo'), hashtext(${familia[0]!.id}))`)
  const otros = familia.map(p => p.id).filter(id => id !== presupuestoId)
  if (!otros.length) return null

  const delPedido = tx.select({ id: pedidos.id }).from(pedidos).where(inArray(pedidos.presupuestoId, otros))
  const delAlbaran = tx.select({ id: albaranes.id }).from(albaranes).where(inArray(albaranes.presupuestoId, otros))
  const [anticipo] = await tx.select({ numero: facturas.numero, presupuestoId: cobros.presupuestoId,
    pedidoId: cobros.pedidoId, albaranId: cobros.albaranId })
    .from(facturas).innerJoin(cobros, eq(cobros.id, facturas.cobroAnticipoId))
    .where(or(inArray(cobros.presupuestoId, otros), inArray(cobros.pedidoId, delPedido),
      inArray(cobros.albaranId, delAlbaran)))
    .limit(1)
  if (!anticipo) return null

  const suyo = anticipo.presupuestoId ?? await presupuestoDe(tx,
    anticipo.pedidoId ? { tipo: 'pedido', id: anticipo.pedidoId } : { tipo: 'albaran', id: anticipo.albaranId! })
  const { numero, revision } = familia.find(p => p.id === suyo)!
  return `El presupuesto ${numero}, revisión ${revision}, tiene el anticipo facturado en la factura `
    + `${anticipo.numero}; continúa desde él`
}

/**
 * El orden contrario: otra revisión del mismo trabajo ya tiene pedido o
 * albarán, y facturar ahora el anticipo la dejaría sin poder facturarse.
 */
export async function motivoRevisionEnMarcha(tx: Tx, presupuestoId: string | null): Promise<string | null> {
  if (!presupuestoId) return null
  const familia = await familiaDe(tx, presupuestoId)
  const propio = familia.find(p => p.id === presupuestoId)
  if (!propio) return null
  for (const otra of familia) {
    if (otra.id === propio.id || otra.serie !== propio.serie || otra.numero !== propio.numero) continue
    const siguiente = await documentoSiguiente(tx, otra.id)
    if (siguiente) {
      return `La revisión ${otra.revision} de este presupuesto ya tiene el ${siguiente.nombre} ${siguiente.numero}`
    }
  }
  return null
}
