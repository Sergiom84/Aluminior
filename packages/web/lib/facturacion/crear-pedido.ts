import { schema } from '@aluminior/db'
import { copiarCobros } from './cobros.ts'
import { bloquearPresupuesto, copiarPresupuesto, marcarAceptado } from './copia-presupuesto.ts'
import { documentoSiguiente } from './documento-siguiente.ts'
import { reservarNumero } from './numeracion.ts'
import { rechazo, type Db, type ResultadoEmision } from './tipos.ts'
import { esquemaPedido } from './validar.ts'

/** Pedido con el presupuesto completo. El presupuesto queda aceptado y deja de ser editable. */
export async function crearPedido(db: Db, entrada: unknown, usuario: string): Promise<ResultadoEmision> {
  const validada = esquemaPedido.safeParse(entrada)
  if (!validada.success) return rechazo(validada.error.issues[0]!.message)
  const { presupuestoId, fecha, clienteCodigo } = validada.data

  return db.transaction(async tx => {
    const p = await bloquearPresupuesto(tx, presupuestoId)
    if (!p || p.creadoPor !== usuario) return rechazo('El presupuesto no existe')
    const previo = await documentoSiguiente(tx, p.id)
    if (previo) return rechazo(`El presupuesto ya tiene el ${previo.nombre} ${previo.numero}`)

    const copia = await copiarPresupuesto(tx, p, 'pedido', clienteCodigo)
    if (!copia.ok) return copia
    // Sin control de fechas: en Productor los números de pedido no siguen su orden.
    const { numero } = await reservarNumero(tx, 'pedido', p.serie, fecha)
    if (numero === null) return rechazo('No quedan números de pedido en el ejercicio')
    const [pedido] = await tx.insert(schema.pedidos).values({ ...copia.cabecera, numero, fecha, creadoPor: usuario })
      .returning({ id: schema.pedidos.id })
    await tx.insert(schema.pedidosLineas).values(copia.lineas.map(l => ({ ...l, pedidoId: pedido!.id })))
    await copiarCobros(tx, { tipo: 'presupuesto', id: p.id }, { tipo: 'pedido', id: pedido!.id }, usuario)
    await marcarAceptado(tx, p)
    return { ok: true, id: pedido!.id, numero }
  })
}
