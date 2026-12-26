import { eq } from 'drizzle-orm'
import { schema } from '@aluminior/db'
import { despieceDeCargos, type ResultadoCerramientoV1 } from '@aluminior/core/estructuras'
import type { ClienteEscritura } from '../cliente-db.ts'
import { persistirManoObra, type SnapshotManoObra } from '../mano-obra/index.ts'
import { persistirResultadoCerramiento } from './resultado-persistido.ts'

/**
 * No recibe piezas independientes: su autoridad es el snapshot versionado. Tras
 * las piezas de la receta van los `Cargos Adic.` de cada elemento, sin coste.
 */
export function despieceDeResultado(resultado: ResultadoCerramientoV1, lineaId: string) {
  const filas = [
    ...resultado.origenes.flatMap(o => o.piezas.map(pieza => ({ origen: o.origen, pieza }))),
    ...despieceDeCargos(resultado).map(c => ({ origen: { tipo: 'MODULO' as const, id: c.moduloId }, pieza: c.pieza })),
  ]
  return filas.map(({ origen, pieza: { ordinal, unidad: _unidad, ...pieza } }) =>
    ({ ...pieza, lineaId, origenTipo: origen.tipo, origenId: origen.id, origenOrdinal: ordinal }))
}

/** La configuración debe estar actualizada y la transacción la aporta la línea. */
export async function escribirResultadosCerramiento(tx: ClienteEscritura, lineaId: string,
  resultado: ResultadoCerramientoV1, manoObra: readonly SnapshotManoObra[],
) {
  await persistirResultadoCerramiento(tx, lineaId, resultado)
  await tx.delete(schema.lineasDespiece).where(eq(schema.lineasDespiece.lineaId, lineaId))
  const piezas = despieceDeResultado(resultado, lineaId)
  if (piezas.length) await tx.insert(schema.lineasDespiece).values(piezas)
  await tx.delete(schema.lineasManoObra).where(eq(schema.lineasManoObra.lineaId, lineaId))
  await persistirManoObra(tx, lineaId, manoObra)
}
