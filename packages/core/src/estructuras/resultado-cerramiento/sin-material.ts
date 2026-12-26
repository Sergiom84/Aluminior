import { esOrigenInvisible } from './invisible.ts'
import { esOrigenSinUnion } from './sin-union.ts'
import type { ResultadoOrigenCerramiento } from './tipos.ts'

/** La unión `SIN UNION` y el elemento invisible no llevan material: no es que les falte. */
export function esOrigenSinMaterial(origen: ResultadoOrigenCerramiento): boolean {
  return esOrigenSinUnion(origen) || esOrigenInvisible(origen)
}
