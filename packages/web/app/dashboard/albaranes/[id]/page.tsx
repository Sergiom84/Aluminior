import Link from 'next/link'
import { notFound } from 'next/navigation'
import { crearDb } from '@aluminior/db'
import { referenciaDocumento } from '@aluminior/core/facturacion'
import { leerAlbaran } from '../../../../lib/facturacion/index.ts'
import { EmitirDocumento } from '../../_components/documento-venta/emitir-documento.tsx'
import { CobrosDocumento } from '../../_components/documento-venta/cobros-documento.tsx'
import { FichaDocumentoVenta } from '../../_components/documento-venta/ficha.tsx'
import { usuarioActual } from '../../presupuestos/_lib/usuario-actual.ts'
import { Shell } from '../../_components/shell.tsx'
import { emitirFacturaAction } from '../../facturas/_lib/acciones.ts'
import { referenciaPresupuesto } from '../../presupuestos/_lib/identidad-documento.ts'

export const dynamic = 'force-dynamic'

export default async function DetalleAlbaran({ params }: { params: Promise<{ id: string }> }) {
  const datos = await leerAlbaran(crearDb(), (await params).id, await usuarioActual())
  if (!datos) notFound()
  const { cabecera, lineas, presupuesto, pedido, factura, nifFicha } = datos
  return <Shell moduloActivo="albaranes">
    <FichaDocumentoVenta titulo="Albaranes de Clientes. Detalle" volver="/dashboard/albaranes" documento={cabecera}
      lineas={lineas} cobros={<CobrosDocumento documento={{ tipo: 'albaran', id: cabecera.id }} />} estado={factura ? 'FACTURADO' : 'PENDIENTE'}
      origen={pedido
        ? <Link href={`/dashboard/pedidos/${pedido.id}`} style={{ color: 'var(--al-accent)' }}>
          Pedido {referenciaDocumento(pedido.serie, pedido.numero)}</Link>
        : <Link href={`/dashboard/presupuestos/${presupuesto.id}`} style={{ color: 'var(--al-accent)' }}>
          Presupuesto {referenciaPresupuesto(presupuesto.numero, presupuesto.revision)}</Link>}
      acciones={factura
        ? <Link href={`/dashboard/facturas/${factura.id}`} className="al-command">
          Factura {referenciaDocumento(factura.serie, factura.numero)}</Link>
        : <EmitirDocumento etiqueta="Facturar" confirmar="Emitir factura" rutaDestino="/dashboard/facturas"
          fechaInicial={cabecera.fecha} fechaMinima={cabecera.fecha} pedirCliente={!cabecera.clienteCodigo}
          aviso={cabecera.clienteCodigo && !nifFicha ? 'El cliente no tiene NIF' : undefined}
          accion={emitirFacturaAction.bind(null, cabecera.id)} />} />
  </Shell>
}
