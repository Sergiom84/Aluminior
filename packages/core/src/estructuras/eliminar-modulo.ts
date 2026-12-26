/**
 * Eliminar cualquier elemento del cerramiento. El primero es la referencia de
 * posición: al quitarlo, el siguiente ocupa su sitio y los demás se vuelven a
 * colgar de él. Los otros se eliminan con lo que cuelga de ellos, como Productor.
 */
import type { ConfiguracionCerramiento, ConfiguracionCerramientoV3, ModuloCerramiento, UnionCerramiento } from './cerramiento.ts'
import { TIPO_UNION_NUEVA } from './tipo-union-valores.ts'
import {
  UNION_SIN_CONFIGURAR, anclajesCerramiento, composicionExplicita, eliminarModuloConDependientes, esModuloRaiz,
  posicionesCerramiento, type AnclajeModulo, type LadoAnclaje,
} from './composicion-cerramiento.ts'
import { ordenarPorAnclajes } from './mover-modulo.ts'

function haySolape(configuracion: ConfiguracionCerramiento): boolean {
  const rects = [...posicionesCerramiento(configuracion).modulos.values()]
  return rects.some((a, i) => rects.slice(i + 1).some((b) =>
    a.x < b.x + b.ancho && b.x < a.x + a.ancho && a.y < b.y + b.alto && b.y < a.y + a.alto))
}

/** `nuevo` pasa a ser la referencia; lo que colgaba de la antigua, cuelga de él por el mismo lado. */
function sustituirRaiz(base: ConfiguracionCerramientoV3, nuevo: ModuloCerramiento): ConfiguracionCerramientoV3 | null {
  const raiz = base.modulos[0]
  const anclajes = anclajesCerramiento(base)
  const hijoEn = (id: string, lado: LadoAnclaje) =>
    base.modulos.find((m) => anclajes.get(m.id)?.moduloId === id && anclajes.get(m.id)?.lado === lado)
  const sueltas = new Set<string>([anclajes.get(nuevo.id)!.unionId])
  const nuevas = new Map<string, UnionCerramiento>()
  const colgar = (hijo: ModuloCerramiento, anclaje: AnclajeModulo): ModuloCerramiento => {
    // Extremo libre por ese lado: si el nuevo ya tiene vecino, se cuelga del último.
    let padre = nuevo
    for (let otro = hijoEn(padre.id, anclaje.lado); otro; otro = hijoEn(padre.id, anclaje.lado)) padre = otro
    // La unión junta ahora otras dos piezas: queda sin configurar, como al mover.
    nuevas.set(anclaje.unionId, { id: anclaje.unionId, codigo: UNION_SIN_CONFIGURAR.codigo,
      grosorMm: UNION_SIN_CONFIGURAR.grosorMm, longitudMm: anclaje.lado === 'abajo' ? padre.anchoMm : padre.altoMm,
      tipo: TIPO_UNION_NUEVA })
    return { ...hijo, anclaje: { ...anclaje, moduloId: padre.id } }
  }
  const { anclaje: _anclaje, ...referencia } = nuevo
  const modulos = ordenarPorAnclajes([referencia, ...base.modulos
    .filter((m) => m.id !== raiz.id && m.id !== nuevo.id)
    .map((m) => m.anclaje!.moduloId === raiz.id ? colgar(m, m.anclaje!) : m)])
  if (!modulos) return null
  const siguiente = { ...base, modulos, uniones: base.uniones
    .filter((u) => !sueltas.has(u.id)).map((u) => nuevas.get(u.id) ?? u) }
  return haySolape(siguiente) ? null : siguiente
}

/** Null si es el único elemento o si los demás no caben sin solaparse. */
export function eliminarElementoCerramiento(
  configuracion: ConfiguracionCerramiento,
  id: string,
): ConfiguracionCerramiento | null {
  if (configuracion.modulos.length < 2 || !configuracion.modulos.some((m) => m.id === id)) return null
  if (!esModuloRaiz(configuracion, id)) return eliminarModuloConDependientes(configuracion, id)
  const base = composicionExplicita(configuracion)
  for (const candidato of base.modulos.filter((m) => m.anclaje?.moduloId === id)) {
    const siguiente = sustituirRaiz(base, candidato)
    if (siguiente) return siguiente
  }
  return null
}
