import { eq, sql } from 'drizzle-orm'
import { schema } from '@aluminior/db'
import { siguienteNumero } from '@aluminior/core/facturacion'
import type { Tx } from './tipos.ts'

const TABLAS = { pedido: schema.pedidos, albaran: schema.albaranes, factura: schema.facturas } as const

export interface Reserva { readonly numero: number | null; readonly ultimaFecha: string | null }

/**
 * Reserva el siguiente número dentro de la transacción que inserta el
 * documento. El bloqueo dura hasta el commit, así que dos altas a la vez se
 * hacen en fila; si una falla, su número vuelve a quedar libre.
 */
export async function reservarNumero(
  tx: Tx, tipo: keyof typeof TABLAS, serie: string, fecha: string,
): Promise<Reserva> {
  await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtextextended(${`facturacion:${tipo}:${serie}`}, 0))`)
  const tabla = TABLAS[tipo]
  const ejercicio = Number(fecha.slice(0, 4)) % 100
  const [fila] = await tx.select({
    maximo: sql<number | null>`MAX(${tabla.numero}) FILTER (WHERE ${tabla.numero} / 10000 = ${ejercicio}::int)`,
    ultimaFecha: sql<string | null>`MAX(${tabla.fecha})::text`,
  }).from(tabla).where(eq(tabla.serie, serie))
  return { numero: siguienteNumero(fecha, fila?.maximo == null ? null : Number(fila.maximo)),
    ultimaFecha: fila?.ultimaFecha ?? null }
}
