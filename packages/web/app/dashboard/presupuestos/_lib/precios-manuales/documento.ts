/** Todo lo pendiente de precio en un presupuesto, en el orden de sus líneas. */
import type { schema } from '@aluminior/db'
import type { ResultadoCerramientoV1 } from '@aluminior/core/estructuras'
import type { ClienteEscritura } from '../cliente-db.ts'
import { leerPendientesArticulo } from './articulo-suelto.ts'
import { leerPendientesPrecio } from './pendientes.ts'
import type { LineaPendientePrecio } from './tipos.ts'

export async function leerPendientesDocumento(
  cliente: ClienteEscritura, cabecera: typeof schema.presupuestos.$inferSelect,
  lineas: readonly typeof schema.lineas.$inferSelect[], resultados: ReadonlyMap<string, ResultadoCerramientoV1 | null>,
): Promise<LineaPendientePrecio[]> {
  const orden = new Map(lineas.map((linea, indice) => [linea.id, indice]))
  return [...await leerPendientesPrecio(cliente, lineas, resultados), ...await leerPendientesArticulo(cliente, cabecera, lineas)]
    .sort((a, b) => orden.get(a.lineaId)! - orden.get(b.lineaId)!)
}
