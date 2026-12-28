/** Línea escrita a mano en un pedido (F4): los 99 € de la 260232. Sólo antes del albarán. */
import { asc, eq } from 'drizzle-orm'
import { schema } from '@aluminior/db'
import { calcularImportes, totalLineaManual } from '@aluminior/core/facturacion'
import { rechazo, type Db } from './tipos.ts'
import { esquemaLineaPedido } from './validar.ts'

const { pedidos, pedidosLineas, albaranes } = schema

export type ResultadoLinea = { readonly ok: true } | { readonly ok: false; readonly mensaje: string }

export async function anadirLineaPedido(db: Db, entrada: unknown, usuario: string): Promise<ResultadoLinea> {
  const validada = esquemaLineaPedido.safeParse(entrada)
  if (!validada.success) return rechazo(validada.error.issues[0]!.message)
  const { pedidoId, descripcion, cantidad, precio } = validada.data

  return db.transaction(async tx => {
    // El mismo bloqueo que toma el albarán: o la copia con la línea o ésta se rechaza.
    const [pedido] = await tx.select().from(pedidos).where(eq(pedidos.id, pedidoId)).for('update')
    if (!pedido || pedido.creadoPor !== usuario) return rechazo('El pedido no existe')
    const [albaran] = await tx.select({ numero: albaranes.numero }).from(albaranes)
      .where(eq(albaranes.pedidoId, pedido.id)).limit(1)
    if (albaran) return rechazo(`El pedido ya tiene el albarán ${albaran.numero}`)

    const lineas = await tx.select({ orden: pedidosLineas.orden, total: pedidosLineas.total }).from(pedidosLineas)
      .where(eq(pedidosLineas.pedidoId, pedido.id)).orderBy(asc(pedidosLineas.orden))
    const total = totalLineaManual(cantidad, precio)
    await tx.insert(pedidosLineas).values({ pedidoId: pedido.id, orden: (lineas.at(-1)?.orden ?? 0) + 1,
      tipo: 'ARTICULO', codigo: 'VARIOS', descripcion, cantidad, precioUnitario: precio, total, pvpManual: true })
    const { subtotal, descuentoImporte, baseImponible, cuotaIva, total: totalPedido } = calcularImportes(
      [...lineas.map(l => l.total), total], pedido.descuentoPorc, pedido.tipoIva)
    await tx.update(pedidos).set({ subtotal, descuentoImporte, baseImponible, cuotaIva, total: totalPedido })
      .where(eq(pedidos.id, pedido.id))
    return { ok: true }
  })
}
