/**
 * Comprueba que el presupuesto pertenece a la sesión actual antes de escribir
 * en él. Lo usan las acciones que reciben un `presupuestoId` del cliente, para
 * que un id conocido no permita tocar el presupuesto de otro usuario.
 */

import { eq } from 'drizzle-orm'
import { crearDb, schema } from '@aluminior/db'
import { usuarioActual } from './usuario-actual.ts'
import { esPropio } from '../../_lib/propiedad/propiedad.ts'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export async function presupuestoPropio(presupuestoId: unknown): Promise<boolean> {
  if (typeof presupuestoId !== 'string' || !UUID.test(presupuestoId)) return false
  const usuario = await usuarioActual()
  if (!usuario) return false
  const [fila] = await crearDb().select({ creadoPor: schema.presupuestos.creadoPor })
    .from(schema.presupuestos).where(eq(schema.presupuestos.id, presupuestoId)).limit(1)
  return esPropio(fila, usuario)
}
