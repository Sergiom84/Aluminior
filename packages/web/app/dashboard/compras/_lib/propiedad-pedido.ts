/**
 * Comprueba que el pedido de compra pertenece a la sesión actual. Las acciones
 * que reciben un `pedidoId` del cliente lo usan antes de escribir.
 */

import { eq } from 'drizzle-orm'
import { crearDb, schema } from '@aluminior/db'
import { usuarioActual } from '../../presupuestos/_lib/usuario-actual.ts'
import { esPropio } from '../../_lib/propiedad/propiedad.ts'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export async function pedidoPropio(pedidoId: unknown): Promise<boolean> {
  if (typeof pedidoId !== 'string' || !UUID.test(pedidoId)) return false
  const usuario = await usuarioActual()
  if (!usuario) return false
  const [fila] = await crearDb().select({ creadoPor: schema.pedidosCompra.creadoPor })
    .from(schema.pedidosCompra).where(eq(schema.pedidosCompra.id, pedidoId)).limit(1)
  return esPropio(fila, usuario)
}
