import Link from 'next/link'
import { notFound } from 'next/navigation'
import { crearDb } from '@aluminior/db'
import { referenciaDocumento } from '@aluminior/core/facturacion'
import { leerPedido } from '../../../../lib/facturacion/index.ts'
import { CobrosDocumento } from '../../_components/documento-venta/cobros-documento.tsx'
import { EmitirDocumento } from '../../_components/documento-venta/emitir-documento.tsx'
import { FichaDocumentoVenta } from '../../_components/documento-venta/ficha.tsx'
import { usuarioActual } from '../../presupuestos/_lib/usuario-actual.ts'
import { Shell } from '../../_components/shell.tsx'
import { crearAlbaranDePedidoAction } from '../../albaranes/_lib/acciones.ts'
import { AnadirLinea } from '../_components/anadir-linea.tsx'
import { fechaLocalMadrid } from '../../presupuestos/_lib/fecha-local.ts'
import { referenciaPresupuesto } from '../../presupuestos/_lib/identidad-documento.ts'

export const dynamic = 'force-dynamic'

export default async function DetallePedido({ params }: { params: Promise<{ id: string }> }) {
  const datos = await leerPedido(crearDb(), (await params).id, await usuarioActual())
  if (!datos) notFound()
  const { cabecera, lineas, presupuesto, albaran } = datos
  const hoy = fechaLocalMadrid()
  return <Shell moduloActivo="pedidos">
    <FichaDocumentoVenta titulo="Pedidos de Clientes. Detalle" volver="/dashboard/pedidos" documento={cabecera}
      lineas={lineas} cobros={<CobrosDocumento documento={{ tipo: 'pedido', id: cabecera.id }} />}
      origen={<Link href={`/dashboard/presupuestos/${presupuesto.id}`} style={{ color: 'var(--al-accent)' }}>
        Presupuesto {referenciaPresupuesto(presupuesto.numero, presupuesto.revision)}</Link>}
      acciones={albaran
        ? <Link href={`/dashboard/albaranes/${albaran.id}`} className="al-command">
          Albarán {referenciaDocumento(albaran.serie, albaran.numero)}</Link>
        : <><AnadirLinea pedidoId={cabecera.id} />
          <EmitirDocumento etiqueta="Pasar a albarán" confirmar="Crear albarán" rutaDestino="/dashboard/albaranes"
            fechaInicial={hoy < cabecera.fecha ? cabecera.fecha : hoy} fechaMinima={cabecera.fecha}
            accion={crearAlbaranDePedidoAction.bind(null, cabecera.id)} /></>} />
  </Shell>
}
