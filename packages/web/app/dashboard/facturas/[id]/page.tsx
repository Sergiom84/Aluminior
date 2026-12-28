import Link from 'next/link'
import { notFound } from 'next/navigation'
import { crearDb } from '@aluminior/db'
import { referenciaDocumento } from '@aluminior/core/facturacion'
import { leerFactura } from '../../../../lib/facturacion/index.ts'
import { CobrosDocumento } from '../../_components/documento-venta/cobros-documento.tsx'
import { FichaDocumentoVenta } from '../../_components/documento-venta/ficha.tsx'
import { usuarioActual } from '../../presupuestos/_lib/usuario-actual.ts'
import { Shell } from '../../_components/shell.tsx'
import { referenciaPresupuesto } from '../../presupuestos/_lib/identidad-documento.ts'

export const dynamic = 'force-dynamic'

/** De dónde sale la factura: su albarán o, si es de anticipo, el documento del cobro. */
function textoOrigen(o: NonNullable<Awaited<ReturnType<typeof leerFactura>>>['origen']) {
  if (o.tipo === 'presupuesto') return `Presupuesto ${referenciaPresupuesto(o.numero, o.revision)}`
  return `${o.tipo === 'pedido' ? 'Pedido' : 'Albarán'} ${referenciaDocumento(o.serie, o.numero)}`
}
const RUTAS = { presupuesto: 'presupuestos', pedido: 'pedidos', albaran: 'albaranes' } as const

export default async function DetalleFactura({ params }: { params: Promise<{ id: string }> }) {
  const datos = await leerFactura(crearDb(), (await params).id, await usuarioActual())
  if (!datos) notFound()
  const { cabecera, lineas, origen } = datos
  return <Shell moduloActivo="facturas">
    <FichaDocumentoVenta titulo="Facturas de Clientes. Detalle" volver="/dashboard/facturas" documento={cabecera}
      lineas={lineas} cobros={<CobrosDocumento documento={{ tipo: 'factura', id: cabecera.id }} />} origen={<Link href={`/dashboard/${RUTAS[origen.tipo]}/${origen.id}`} style={{ color: 'var(--al-accent)' }}>
        {textoOrigen(origen)}</Link>} />
  </Shell>
}
