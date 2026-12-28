import { crearDb } from '@aluminior/db'
import { referenciaDocumento } from '@aluminior/core/facturacion'
import { listarPedidos } from '../../../lib/facturacion/index.ts'
import { usuarioActual } from '../presupuestos/_lib/usuario-actual.ts'
import { ListaDocumentosVenta } from '../_components/documento-venta/lista.tsx'
import { Shell } from '../_components/shell.tsx'

export const dynamic = 'force-dynamic'

export default async function Pedidos() {
  const filas = await listarPedidos(crearDb(), await usuarioActual())
  return <Shell moduloActivo="pedidos">
    <ListaDocumentosVenta titulo="Pedidos de Clientes" ruta="/dashboard/pedidos" columnaRelacion="Albarán"
      vacio="Todavía no hay pedidos." filas={filas.map(f => ({ ...f, relacionado: f.destinoId && f.destinoNumero
        ? { href: `/dashboard/albaranes/${f.destinoId}`, texto: referenciaDocumento(f.serie, f.destinoNumero) } : null }))} />
  </Shell>
}
