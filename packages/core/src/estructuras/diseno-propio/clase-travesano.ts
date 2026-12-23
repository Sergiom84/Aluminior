/**
 * Clase (`TravVP`) del travesaño que se añade a un diseño: de puerta en un marco
 * de puerta (`PTA`) y de ventana en los demás, como en los documentos de Productor.
 */
import { TIPO_NODO, type NodoDiseno } from '../../despiece/diseno-propio/index.ts'

export const claseTravesanoDeMarco = (tipoMarco: string | null | undefined): 'V' | 'P' => tipoMarco === 'PTA' ? 'P' : 'V'

export const claseTravesanoNuevo = (nodos: readonly NodoDiseno[]): 'V' | 'P' =>
  claseTravesanoDeMarco(nodos.find(n => n.tipo === TIPO_NODO.marco)?.tipoMarco)
