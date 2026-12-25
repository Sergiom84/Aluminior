/**
 * Tapajuntas que rodea el conjunto entero (`VCerramientos.CodTapajuntas`).
 *
 * En Productor es un elemento más del GRUPO, con las medidas exteriores del
 * conjunto, y no descuenta medida a los elementos (260653: 17,87 € aparte de los
 * dos elementos). Convive con el tapajuntas propio de un elemento.
 */
import type { AccesorioLineaCatalogo } from '../despiece/linea-catalogo/tipos.ts'
import type { ConfiguracionCerramiento } from './cerramiento.ts'
import { tapajuntasModuloValido, type TapajuntasModulo } from './compacto-cerramiento.ts'
import { composicionExplicita } from './composicion-cerramiento.ts'

export type TapajuntasConjunto = Omit<TapajuntasModulo, 'descontarHueco'>

/** Identidad del origen valorado; ningún elemento ni unión puede usarla. */
export const ID_TAPAJUNTAS_CONJUNTO = 'tapajuntas-conjunto'

export function tapajuntasConjuntoValido(valor: unknown): valor is TapajuntasConjunto | undefined {
  return tapajuntasModuloValido(valor) && valor?.descontarHueco === undefined
}

export function asignarTapajuntasConjunto(
  configuracion: ConfiguracionCerramiento,
  tapajuntas: TapajuntasConjunto | null,
): ConfiguracionCerramiento {
  if (!tapajuntas) {
    if (!configuracion.tapajuntas) return configuracion
    const { tapajuntas: _anterior, ...resto } = configuracion
    return resto as ConfiguracionCerramiento
  }
  return { ...composicionExplicita(configuracion), tapajuntas }
}

/** Sin acabado propio toma el de la línea. */
export function accesorioTapajuntasConjunto(
  tapajuntas: TapajuntasConjunto,
  acabadoLinea: string | null | undefined,
): AccesorioLineaCatalogo {
  return {
    estructura: tapajuntas.estructuraCodigo.trim().toUpperCase(),
    acabado: tapajuntas.acabadoCodigo?.trim().toUpperCase() || acabadoLinea?.trim().toUpperCase() || 'UNI',
    opciones: tapajuntas.opciones ?? ['G1O0', 'G2O0', 'G3O0', 'G4O0'],
  }
}
