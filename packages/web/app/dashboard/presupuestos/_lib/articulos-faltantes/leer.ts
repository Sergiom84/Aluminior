/** Líneas de cerramiento que piden artículos que siguen sin estar en el catálogo. */
import { asc, inArray } from 'drizzle-orm'
import { schema } from '@aluminior/db'
import type { ResultadoCerramientoV1 } from '@aluminior/core/estructuras'
import type { ClienteEscritura } from '../cliente-db.ts'
import { detectarFaltantes, type Faltante } from './detectar.ts'

export interface LineaConFaltantes { lineaId: string; articuloLinea: string; faltantes: Faltante[] }
export interface ArticulosFaltantes {
  lineas: LineaConFaltantes[]
  familias: { codigo: string; descripcion: string }[]
}

export async function leerArticulosFaltantes(
  cliente: ClienteEscritura,
  lineas: readonly { id: string; avisoValoracion?: string | null }[],
  resultados: ReadonlyMap<string, ResultadoCerramientoV1 | null>,
): Promise<ArticulosFaltantes> {
  const detectadas = lineas.flatMap((linea) => {
    const resultado = resultados.get(linea.id)
    if (resultado === undefined) return []
    const faltantes = detectarFaltantes([linea.avisoValoracion,
      ...(resultado?.origenes.flatMap((o) => o.diagnosticos.map((d) => d.detalle)) ?? [])])
    const elementos = [...new Set(resultado?.origenes.filter((o) => o.origen.tipo === 'MODULO').map((o) => o.codigo))]
    return faltantes.length ? [{ lineaId: linea.id, articuloLinea: elementos.join('+'), faltantes }] : []
  })
  if (!detectadas.length) return { lineas: [], familias: [] }
  const codigos = [...new Set(detectadas.flatMap((l) => l.faltantes.map((f) => f.codigo)))]
  const existentes = new Set((await cliente.select({ codigo: schema.articulos.codigo }).from(schema.articulos)
    .where(inArray(schema.articulos.codigo, codigos))).map((a) => a.codigo))
  const pendientes = detectadas
    .map((l) => ({ ...l, faltantes: l.faltantes.filter((f) => !existentes.has(f.codigo)) }))
    .filter((l) => l.faltantes.length)
  const familias = pendientes.length ? await cliente
    .select({ codigo: schema.familias.codigo, descripcion: schema.familias.descripcion })
    .from(schema.familias).orderBy(asc(schema.familias.codigo)) : []
  return { lineas: pendientes, familias }
}
