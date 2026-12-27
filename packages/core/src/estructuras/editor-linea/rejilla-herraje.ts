/**
 * Productor enseña en una sola rejilla las opciones del conjunto de la serie y
 * las del herraje elegido (0017, 27/12/2026: C2 GMC400 lista 1, 2 y 12 de HU315
 * junto a 13, 15 y 980 de GMC400). El desplegable `Herraje` elige entre los
 * conjuntos que no son el de la serie.
 */
export function herrajesDeRejilla(
  conjuntos: readonly string[], serie: string,
): { codigo: string; conjuntos: string[] }[] {
  const deSerie = conjuntos.filter((c) => c === serie)
  const herrajes = conjuntos.filter((c) => c !== serie)
  if (!herrajes.length) return deSerie.map((codigo) => ({ codigo, conjuntos: [codigo] }))
  return herrajes.map((codigo) => ({ codigo, conjuntos: [...deSerie, codigo] }))
}
