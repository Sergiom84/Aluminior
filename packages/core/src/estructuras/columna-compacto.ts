/**
 * Columna que cubre la persiana de un compacto.
 *
 * Si de la ventana cuelga otra pieza por debajo (unión `H`), Productor valora el
 * compacto al alto de toda la columna y propone el cajón por ese alto. Contrastado
 * en EMP0016 (copia del 13/11/2026): acierta la altura en 26 de los 29 compactos
 * con pieza colgada y el cajón en 26. Dos quedan a 2 mm (nDoc 1029 y 1124).
 *
 * Con un tubo de unión al lado, Productor corrige la altura al poner la unión y
 * descuenta el cajón (lo confirma el operador, 24/12/2026): 260673, 1116 y 1339.
 * Con uniones finas (0 a 2 mm) no ocurre nunca. Queda sin explicar la segunda
 * columna de 1339, que no lo descuenta; en 912 la ventana (180) no cubre el cajón.
 * Una pieza que solo está debajo, sin unión propia, no cuenta (nDoc 871 y 1263).
 * Sin pieza colgada manda el alto de la ventana: 234 de 246.
 */
import type { ConfiguracionCerramiento } from './cerramiento.ts'
import { anclajesCerramiento, unionConfigurada } from './composicion-cerramiento.ts'
import { altoColumnaMm } from './columna-piezas.ts'
import { esModuloInvisible } from './elemento-invisible.ts'
import { GROSOR_TUBO_MM } from './medidas-uniones.ts'
import { cajonPorDefectoCompacto } from './opciones-compacto.ts'

/**
 * Alto de la ventana más el de las piezas que cuelgan de ella, una tras otra.
 * Hipótesis: un hueco invisible o una pieza con compacto propio cortan la columna.
 */
export function altoColumnaCompactoMm(configuracion: ConfiguracionCerramiento, moduloId: string): number {
  return altoColumnaMm(configuracion, moduloId, pieza => Boolean(pieza.compacto) || esModuloInvisible(pieza))
}

/** Si la pieza toca un tubo de unión por un lado. */
export function tieneTuboLateral(configuracion: ConfiguracionCerramiento, moduloId: string): boolean {
  if (configuracion.repartoUniones !== 'PIEZAS') return false
  const grosor = new Map(configuracion.uniones.filter(unionConfigurada).map(u => [u.id, u.grosorMm]))
  return [...anclajesCerramiento(configuracion)].some(([id, anclaje]) => anclaje.lado !== 'abajo' &&
    (id === moduloId || anclaje.moduloId === moduloId) && (grosor.get(anclaje.unionId) ?? 0) >= GROSOR_TUBO_MM)
}

/** Altura total que propone Productor; sin pieza colgada, `columnaMm` es el alto de la ventana. */
export function alturaPropuestaCompactoMm({ altoMm, columnaMm, altoCajonMm, descontarHueco, tuboLateral }: {
  altoMm: number; columnaMm: number; altoCajonMm: number; descontarHueco?: boolean; tuboLateral: boolean
}): number {
  if (!descontarHueco) return columnaMm + altoCajonMm
  return tuboLateral && columnaMm > altoMm && altoMm > altoCajonMm ? columnaMm - altoCajonMm : columnaMm
}

/**
 * Altura total que recibe el despiece: la escrita a mano («Forzar medidas
 * manuales» de Productor) o la de la columna. Sin pieza colgada devuelve
 * `undefined` y el despiece usa la ventana.
 */
export function alturaTotalCompactoMm(configuracion: ConfiguracionCerramiento, moduloId: string): number | undefined {
  const modulo = configuracion.modulos.find(m => m.id === moduloId)
  if (!modulo?.compacto) return undefined
  if (modulo.compacto.alturaTotalMm !== undefined) return modulo.compacto.alturaTotalMm
  const columnaMm = altoColumnaCompactoMm(configuracion, moduloId)
  if (columnaMm === modulo.altoMm) return undefined
  return alturaPropuestaCompactoMm({ ...modulo.compacto, altoMm: modulo.altoMm, columnaMm,
    tuboLateral: tieneTuboLateral(configuracion, moduloId) })
}

/**
 * Tras añadir, quitar o cambiar piezas, el cajón que seguía la propuesta se
 * vuelve a proponer para la columna nueva. El elegido a mano se respeta.
 */
export function ajustarCajonesColumna<T extends ConfiguracionCerramiento>(
  antes: ConfiguracionCerramiento | null, despues: T, elegidos: readonly string[] = [],
): T {
  if (!antes) return despues
  const previos = new Map(antes.modulos.map(m => [m.id, m.compacto]))
  let cambia = false
  const modulos = despues.modulos.map(modulo => {
    const previo = previos.get(modulo.id)
    if (!modulo.compacto || !previo || elegidos.includes(modulo.id) ||
      previo.altoCajonMm !== modulo.compacto.altoCajonMm ||
      previo.altoCajonMm !== cajonPorDefectoCompacto(altoColumnaCompactoMm(antes, modulo.id))) return modulo
    const altoCajonMm = cajonPorDefectoCompacto(altoColumnaCompactoMm(despues, modulo.id))
    if (altoCajonMm === modulo.compacto.altoCajonMm) return modulo
    cambia = true
    return { ...modulo, compacto: { ...modulo.compacto, altoCajonMm } }
  })
  return cambia ? { ...despues, modulos } : despues
}
