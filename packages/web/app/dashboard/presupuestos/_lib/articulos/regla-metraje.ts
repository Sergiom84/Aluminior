/** Múltiplos, mínimo y recargos por medida de la ficha: lo que `importeFila` necesita además del PVP. */
import { eq, inArray } from 'drizzle-orm'
import { schema } from '@aluminior/db'
import type { ReglaMetraje } from '@aluminior/core/precios'
import type { ClienteEscritura } from '../cliente-db.ts'

export async function leerReglasMetraje(db: ClienteEscritura, codigos: readonly string[]): Promise<Map<string, ReglaMetraje>> {
  if (!codigos.length) return new Map()
  const lista = [...new Set(codigos)]
  const fichas = await db.select({
    codigo: schema.articulos.codigo, minimo: schema.articulos.metrajeMinimo, conIncrementos: schema.articulosDespiece.incrementosPrecio,
    multiploAncho: schema.articulos.metrajeMultiploAncho, multiploLargo: schema.articulos.metrajeMultiploLargo,
  }).from(schema.articulos)
    .leftJoin(schema.articulosDespiece, eq(schema.articulosDespiece.articuloCodigo, schema.articulos.codigo))
    .where(inArray(schema.articulos.codigo, lista))
  const incrementos = await db.select().from(schema.articulosIncrementosPrecio)
    .where(inArray(schema.articulosIncrementosPrecio.articuloCodigo, lista))
  return new Map(fichas.map(f => [f.codigo, {
    minimo: Number(f.minimo ?? 0), multiploAnchoCm: Number(f.multiploAncho ?? 0), multiploLargoCm: Number(f.multiploLargo ?? 0),
    incrementos: f.conIncrementos ? incrementos.filter(i => i.articuloCodigo === f.codigo).map(i => ({
      tipo: i.tipo as 'MET' | 'MED', desde: Number(i.desde), hasta: Number(i.hasta), porcentaje: Number(i.porcentaje) })) : [],
  }]))
}
