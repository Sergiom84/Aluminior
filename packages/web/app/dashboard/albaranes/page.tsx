import { crearDb } from '@aluminior/db'
import { referenciaDocumento } from '@aluminior/core/facturacion'
import { listarAlbaranes } from '../../../lib/facturacion/index.ts'
import { usuarioActual } from '../presupuestos/_lib/usuario-actual.ts'
import { ListaDocumentosVenta } from '../_components/documento-venta/lista.tsx'
import { Shell } from '../_components/shell.tsx'

export const dynamic = 'force-dynamic'

export default async function Albaranes() {
  const filas = await listarAlbaranes(crearDb(), await usuarioActual())
  return <Shell moduloActivo="albaranes">
    <ListaDocumentosVenta titulo="Albaranes de Clientes" ruta="/dashboard/albaranes" columnaRelacion="Factura"
      vacio="Todavía no hay albaranes." filas={filas.map(f => ({ ...f, relacionado: f.destinoId && f.destinoNumero
        ? { href: `/dashboard/facturas/${f.destinoId}`, texto: referenciaDocumento(f.serie, f.destinoNumero) } : null }))} />
  </Shell>
}
