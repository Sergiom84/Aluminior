/**
 * Tipo de unión lateral de Productor (`VCerramientosDet.TipoLatFrente`).
 *
 * - Exterior (`E`): separa módulos. Cada pieza pierde la mitad del grosor. Es lo
 *   que significa una unión guardada sin tipo.
 * - Interior (`I`): las piezas forman un solo módulo. Se reparten a partes iguales
 *   lo que quitan todas sus uniones, y un compacto las cubre a todas.
 *
 * EMP0016 (copia del 13/11/2026): con este campo aciertan el ancho 554 de 567
 * piezas de la fila superior; con «la mitad a cada lado» siempre, 517. Ejemplos:
 * 923 (600, 1330 y 1330 pierden 11,3 cada una) y 1247 (seis pierden 6,7). Las
 * filas colgadas no reparten (864 y 1240). Persiana única: 1019 y 1020, dos `PC2`
 * de 1250 con un `COM009` de 2500. El tipo lo elige el operador: ni el código ni
 * el grosor lo predicen.
 */
import type { ConfiguracionCerramiento } from './cerramiento.ts'
import { modulosSuperioresCerramiento } from './compacto-cerramiento.ts'
import { anclajesCerramiento, unionConfigurada } from './composicion-cerramiento.ts'
import { TIPO_UNION_INTERIOR, type TipoUnion } from './tipo-union-valores.ts'

export * from './tipo-union-valores.ts'

export const tipoUnionValido = (valor: unknown): valor is TipoUnion | undefined =>
  valor === undefined || valor === TIPO_UNION_INTERIOR

/** Si la unión junta dos piezas de la fila superior por un lado: solo ahí actúa el tipo. */
export function admiteTipoUnion(configuracion: ConfiguracionCerramiento, unionId: string): boolean {
  const anclajes = anclajesCerramiento(configuracion)
  const superiores = new Set(modulosSuperioresCerramiento(configuracion.modulos))
  return [...anclajes].some(([id, a]) => a.unionId === unionId && a.lado !== 'abajo' && superiores.has(id))
}

/** Piezas de la fila superior unidas por uniones interiores; solo grupos de dos o más. */
export function bloquesUnionInterior(configuracion: ConfiguracionCerramiento): readonly (readonly string[])[] {
  const interiores = new Set(configuracion.uniones
    .filter(u => u.tipo === TIPO_UNION_INTERIOR && unionConfigurada(u)).map(u => u.id))
  if (!interiores.size) return []
  const superiores = new Set(modulosSuperioresCerramiento(configuracion.modulos))
  const bloque = new Map<string, string[]>()
  for (const { id } of configuracion.modulos) if (superiores.has(id)) bloque.set(id, [id])
  for (const [id, anclaje] of anclajesCerramiento(configuracion)) {
    const a = bloque.get(anclaje.moduloId), b = bloque.get(id)
    if (anclaje.lado === 'abajo' || !interiores.has(anclaje.unionId) || !a || !b || a === b) continue
    a.push(...b)
    for (const pieza of b) bloque.set(pieza, a)
  }
  return [...new Set(bloque.values())].filter(piezas => piezas.length > 1)
}

export interface CompactoCompartido {
  /** Pieza que tiene el compacto. */
  moduloId: string
  /** Ancho que cubre: las piezas del bloque y sus uniones interiores. */
  anchoTotalMm: number
}

/**
 * Compacto que cubre cada pieza de un bloque interior. Solo cuando una única
 * pieza del bloque lo tiene; con varios, cada uno sigue siendo de su pieza.
 */
export function compactosCompartidos(
  configuracion: ConfiguracionCerramiento,
  anchos: ReadonlyMap<string, { anchoMm: number }>,
): ReadonlyMap<string, CompactoCompartido> {
  const salida = new Map<string, CompactoCompartido>()
  const porId = new Map(configuracion.modulos.map(m => [m.id, m]))
  const grosor = new Map(configuracion.uniones.map(u => [u.id, u.grosorMm]))
  const anclajes = anclajesCerramiento(configuracion)
  for (const piezas of bloquesUnionInterior(configuracion)) {
    const conCompacto = piezas.filter(id => porId.get(id)?.compacto)
    if (conCompacto.length !== 1) continue
    const dentro = new Set(piezas)
    let anchoTotalMm = 0
    for (const id of piezas) {
      anchoTotalMm += anchos.get(id)?.anchoMm ?? 0
      const anclaje = anclajes.get(id)
      if (anclaje && dentro.has(anclaje.moduloId)) anchoTotalMm += grosor.get(anclaje.unionId) ?? 0
    }
    for (const id of piezas) salida.set(id, { moduloId: conCompacto[0]!, anchoTotalMm })
  }
  return salida
}
