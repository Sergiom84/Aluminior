import Link from 'next/link'
import { referenciaDocumento } from '@aluminior/core/facturacion'
import { EmitirDocumento } from '../../../_components/documento-venta/emitir-documento.tsx'
import { crearAlbaranAction } from '../../../albaranes/_lib/acciones.ts'
import { crearPedidoAction } from '../../../pedidos/_lib/acciones.ts'
import { fechaLocalMadrid } from '../../_lib/fecha-local.ts'

const DESTINOS = {
  pedido: { nombre: 'Pedido', ruta: '/dashboard/pedidos' },
  albaran: { nombre: 'Albarán', ruta: '/dashboard/albaranes' },
} as const

/** Enlace al pedido o albarán del presupuesto o, si aún no tiene ninguno, los dos pasos posibles. */
export function PasoSiguiente({ presupuestoId, estado, conCliente, siguiente }: {
  presupuestoId: string; estado: string; conCliente: boolean
  siguiente: { tipo: keyof typeof DESTINOS; id: string; serie: string; numero: number } | null
}) {
  if (siguiente) {
    const { nombre, ruta } = DESTINOS[siguiente.tipo]
    return <Link href={`${ruta}/${siguiente.id}`} className="al-command">
      {nombre} {referenciaDocumento(siguiente.serie, siguiente.numero)}</Link>
  }
  if (estado === 'RECHAZADO' || estado === 'ANULADO') return null
  const hoy = fechaLocalMadrid()
  return <>
    <EmitirDocumento etiqueta="Pasar a pedido" confirmar="Crear pedido" rutaDestino={DESTINOS.pedido.ruta}
      fechaInicial={hoy} pedirCliente={!conCliente} accion={crearPedidoAction.bind(null, presupuestoId)} />
    <EmitirDocumento etiqueta="Pasar a albarán" confirmar="Crear albarán" rutaDestino={DESTINOS.albaran.ruta}
      fechaInicial={hoy} accion={crearAlbaranAction.bind(null, presupuestoId)} />
  </>
}
