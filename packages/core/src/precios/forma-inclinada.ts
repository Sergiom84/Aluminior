/**
 * Precio de la forma inclinada (`TipoCurva` 8), leído de la copia de EMP0016 del
 * 23/12/2026: `DiseñoConfig.ArtCurva` = 104, `CurvasGrupoSerLin` 00001 → serie
 * GMA350 con cualquier perfil y `CurvasPrecio` 8/00001 con sus tarifas.
 *
 * El ETL no importa esas tres tablas; mientras no lo haga, esta es su única
 * fila con precio. Una serie fuera del grupo no cobra la forma (ELEGANTPVC en
 * los documentos). Las tarifas 4 a 8 están a cero en origen: se dejan sin precio.
 */
const ARTICULO_CURVA = '104'
const SERIES_CON_CURVA: ReadonlySet<string> = new Set(['GMA350'])
const PVP_POR_TARIFA: Readonly<Record<number, number>> = { 1: 27.75, 2: 27, 3: 26.25 }

export function formaInclinadaDeSerie(serie: string, tarifa: number): { articulo: string; pvp: number | null } | null {
  return SERIES_CON_CURVA.has(serie.trim()) ? { articulo: ARTICULO_CURVA, pvp: PVP_POR_TARIFA[tarifa] ?? null } : null
}
