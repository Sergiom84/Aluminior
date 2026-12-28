import { crearDb } from '@aluminior/db'
import { referenciaDocumento } from '@aluminior/core/facturacion'
import { listarFacturas } from '../../../lib/facturacion/index.ts'
import { usuarioActual } from '../presupuestos/_lib/usuario-actual.ts'
import { ListaDocumentosVenta } from '../_components/documento-venta/lista.tsx'
import { Shell } from '../_components/shell.tsx'

export const dynamic = 'force-dynamic'

export default async function Facturas() {
  const filas = await listarFacturas(crearDb(), await usuarioActual())
  return <Shell moduloActivo="facturas">
    <ListaDocumentosVenta titulo="Facturas de Clientes" ruta="/dashboard/facturas" columnaRelacion="Albarán"
      vacio="Todavía no hay facturas." filas={filas.map(f => ({ ...f, relacionado: f.origenId && f.origenNumero
        ? { href: `/dashboard/albaranes/${f.origenId}`, texto: referenciaDocumento(f.serie, f.origenNumero) } : null }))} />
  </Shell>
}
