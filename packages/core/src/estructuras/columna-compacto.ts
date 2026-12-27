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
import type { CompactoModulo } from './compacto-cerramiento.ts'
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

/** Cajón que no salió de la propuesta: marcado al elegirlo o, en lo guardado sin marca, distinto de ella. */
function cajonElegidoAMano(compacto: CompactoModulo, columnaMm: number): boolean {
  return Boolean(compacto.cajonManual) || compacto.altoCajonMm !== cajonPorDefectoCompacto(columnaMm)
}

/** Si `compacto` conserva el cajón que se eligió a mano en `previo`, guardado con la columna `columnaPreviaMm`. */
function conservaElegido(compacto: CompactoModulo, previo: CompactoModulo | undefined, columnaPreviaMm: number): boolean {
  return previo?.estructuraCodigo === compacto.estructuraCodigo && previo.altoCajonMm === compacto.altoCajonMm &&
    cajonElegidoAMano(previo, columnaPreviaMm)
}

/**
 * Cajón de `compacto` para la columna `columnaMm`: el elegido a mano se respeta y
 * el demás sigue la propuesta, en cualquier orden en que lleguen alto y compacto.
 */
export function cajonVigenteMm(compacto: CompactoModulo, columnaMm: number,
  previo?: CompactoModulo, columnaPreviaMm = columnaMm): number {
  return compacto.cajonManual || conservaElegido(compacto, previo, columnaPreviaMm)
    ? compacto.altoCajonMm : cajonPorDefectoCompacto(columnaMm)
}

/**
 * Antes de copiarlo a otros elementos: el cajón elegido cuando no había marca la
 * necesita, o cada destino lo trataría como propuesta.
 */
export function marcarCajonElegido(configuracion: ConfiguracionCerramiento, moduloId: string,
  compacto: CompactoModulo): CompactoModulo {
  const guardado = configuracion.modulos.find(m => m.id === moduloId)?.compacto
  return conservaElegido(compacto, guardado, altoColumnaCompactoMm(configuracion, moduloId))
    ? { ...compacto, cajonManual: true } : compacto
}

/** Tras cambiar medidas, piezas o compactos, cada cajón propuesto se ajusta a su columna. */
export function ajustarCajonesColumna<T extends ConfiguracionCerramiento>(
  antes: ConfiguracionCerramiento | null, despues: T,
): T {
  if (!antes) return despues
  const previos = new Map(antes.modulos.map(m => [m.id, m.compacto]))
  let cambia = false
  const modulos = despues.modulos.map(modulo => {
    if (!modulo.compacto) return modulo
    const previo = previos.get(modulo.id)
    const altoCajonMm = cajonVigenteMm(modulo.compacto, altoColumnaCompactoMm(despues, modulo.id),
      previo, previo && altoColumnaCompactoMm(antes, modulo.id))
    if (altoCajonMm === modulo.compacto.altoCajonMm) return modulo
    cambia = true
    return { ...modulo, compacto: { ...modulo.compacto, altoCajonMm } }
  })
  return cambia ? { ...despues, modulos } : despues
}
