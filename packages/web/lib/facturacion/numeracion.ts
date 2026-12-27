import { eq, sql } from 'drizzle-orm'
import { schema } from '@aluminior/db'
import { siguienteNumero } from '@aluminior/core/facturacion'
import { fechaVisible, rechazo, type Tx } from './tipos.ts'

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

/** En las facturas el número y la fecha avanzan juntos dentro de la serie. */
export async function reservarNumeroFactura(tx: Tx, serie: string, fecha: string) {
  const { numero, ultimaFecha } = await reservarNumero(tx, 'factura', serie, fecha)
  if (ultimaFecha && fecha < ultimaFecha) {
    return rechazo(`La última factura de la serie es del ${fechaVisible(ultimaFecha)}; la fecha no puede ser anterior`)
  }
  if (numero === null) return rechazo('No quedan números de factura en el ejercicio')
  return { ok: true as const, numero }
}
