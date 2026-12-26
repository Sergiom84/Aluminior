import { eq } from 'drizzle-orm'
import { schema, type crearDb } from '@aluminior/db'

export type Lector = Pick<ReturnType<typeof crearDb>, 'select'>

/** Documento al que pasó el presupuesto: su pedido o, si no lo tiene, su albarán directo. */
export async function documentoSiguiente(lector: Lector, presupuestoId: string) {
  const { pedidos, albaranes } = schema
  const [pedido] = await lector.select({ id: pedidos.id, serie: pedidos.serie, numero: pedidos.numero })
    .from(pedidos).where(eq(pedidos.presupuestoId, presupuestoId)).limit(1)
  if (pedido) return { ...pedido, tipo: 'pedido' as const, nombre: 'pedido' }
  const [albaran] = await lector.select({ id: albaranes.id, serie: albaranes.serie, numero: albaranes.numero })
    .from(albaranes).where(eq(albaranes.presupuestoId, presupuestoId)).limit(1)
  return albaran ? { ...albaran, tipo: 'albaran' as const, nombre: 'albarán' } : null
}
