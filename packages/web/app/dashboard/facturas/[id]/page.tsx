import Link from 'next/link'
import { notFound } from 'next/navigation'
import { crearDb } from '@aluminior/db'
import { referenciaDocumento } from '@aluminior/core/facturacion'
import { leerFactura } from '../../../../lib/facturacion/index.ts'
import { CobrosDocumento } from '../../_components/documento-venta/cobros-documento.tsx'
import { FichaDocumentoVenta } from '../../_components/documento-venta/ficha.tsx'
import { Shell } from '../../_components/shell.tsx'

export const dynamic = 'force-dynamic'

export default async function DetalleFactura({ params }: { params: Promise<{ id: string }> }) {
  const datos = await leerFactura(crearDb(), (await params).id)
  if (!datos) notFound()
  const { cabecera, lineas, albaran } = datos
  return <Shell moduloActivo="facturas">
    <FichaDocumentoVenta titulo="Facturas de Clientes. Detalle" volver="/dashboard/facturas" documento={cabecera}
      lineas={lineas} cobros={<CobrosDocumento documento={{ tipo: 'factura', id: cabecera.id }} />} origen={<Link href={`/dashboard/albaranes/${albaran.id}`} style={{ color: 'var(--al-accent)' }}>
        Albarán {referenciaDocumento(albaran.serie, albaran.numero)}</Link>} />
  </Shell>
}
