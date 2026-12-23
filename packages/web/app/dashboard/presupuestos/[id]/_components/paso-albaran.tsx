import Link from 'next/link'
import { referenciaDocumento } from '@aluminior/core/facturacion'
import { EmitirDocumento } from '../../../_components/documento-venta/emitir-documento.tsx'
import { crearAlbaranAction } from '../../../albaranes/_lib/acciones.ts'
import { fechaLocalMadrid } from '../../_lib/fecha-local.ts'

/** Enlace al albarán del presupuesto o, si aún no tiene, el paso para crearlo. */
export function PasoAlbaran({ presupuestoId, estado, albaran }: {
  presupuestoId: string; estado: string; albaran: { id: string; serie: string; numero: number } | null
}) {
  if (albaran) return <Link href={`/dashboard/albaranes/${albaran.id}`} className="al-command">
    Albarán {referenciaDocumento(albaran.serie, albaran.numero)}</Link>
  if (estado === 'RECHAZADO' || estado === 'ANULADO') return null
  return <EmitirDocumento etiqueta="Pasar a albarán" confirmar="Crear albarán" rutaDestino="/dashboard/albaranes"
    fechaInicial={fechaLocalMadrid()} accion={crearAlbaranAction.bind(null, presupuestoId)} />
}
