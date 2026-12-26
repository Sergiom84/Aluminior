/**
 * Piezas sin PVP de cada línea, leídas del resultado guardado, con la
 * descripción del artículo para que el operador sepa qué está valorando.
 */
import { inArray } from 'drizzle-orm'
import { schema } from '@aluminior/db'
import { pendientesDePrecio, type ResultadoCerramientoV1 } from '@aluminior/core/estructuras'
import { unidadesPosibles } from '@aluminior/core/precios'
import type { ClienteEscritura } from '../cliente-db.ts'
import { piezasDeCargos } from './cargos-cerramiento.ts'
import type { LineaPendientePrecio, PiezaPendientePrecio } from './tipos.ts'

export async function leerPendientesPrecio(
  cliente: ClienteEscritura,
  lineas: readonly { id: string; articuloCodigo: string | null; cantidad?: string; valoracionCompleta?: boolean | null }[],
  resultados: ReadonlyMap<string, ResultadoCerramientoV1 | null>,
): Promise<LineaPendientePrecio[]> {
  const cargosPorLinea = new Map<string, PiezaPendientePrecio[]>()
  for (const linea of lineas) {
    const resultado = resultados.get(linea.id)
    // Con importe o PVP manual, sus cargos no impiden nada.
    if (resultado && !linea.valoracionCompleta)
      cargosPorLinea.set(linea.id, await piezasDeCargos(cliente, resultado, Number(linea.cantidad ?? 1)))
  }
  const porLinea = lineas.flatMap((linea) => {
    const resultado = resultados.get(linea.id)
    const pendientes = resultado ? pendientesDePrecio(resultado) : []
    const cargos = cargosPorLinea.get(linea.id) ?? []
    if (!pendientes.length && !cargos.length) return []
    // El GRUPO no guarda artículo: se nombra por sus elementos (1O, C2+1O…).
    const elementos = [...new Set(resultado!.origenes.filter((o) => o.origen.tipo === 'MODULO').map((o) => o.codigo))]
    return [{ linea, pendientes, cargos, nombre: linea.articuloCodigo?.trim() || elementos.join('+') }]
  })
  if (!porLinea.length) return []
  const codigos = [...new Set(porLinea.flatMap((l) => l.pendientes.map((p) => p.articulo)))]
  const articulos = !codigos.length ? [] : await cliente.select({ codigo: schema.articulos.codigo, descripcion: schema.articulos.descripcion })
    .from(schema.articulos).where(inArray(schema.articulos.codigo, codigos))
  const descripcion = new Map(articulos.map((a) => [a.codigo, a.descripcion]))
  return porLinea.map(({ linea, pendientes, cargos, nombre }) => ({
    lineaId: linea.id,
    articuloLinea: nombre,
    aCero: linea.valoracionCompleta === true,
    piezas: [...pendientes.map((p) => ({
      articulo: p.articulo, descripcion: descripcion.get(p.articulo) ?? p.articulo, acabado: p.acabado,
      unidadCatalogo: p.tipoMetraje, unidades: unidadesPosibles(p.filas), filas: p.filas,
    })), ...cargos],
  }))
}
