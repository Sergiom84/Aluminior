/** Forma del marco en `Diseño V3` (`Curvas y Formas`): recta o con el lado superior inclinado. */
import { TIPO_NODO, type InclinacionMarco } from '../../despiece/diseno-propio/index.ts'
import type { DisenoPropioModulo } from './composicion-visual.ts'

export function inclinacionDisenoPropio(diseno: DisenoPropioModulo | undefined): InclinacionMarco | null {
  return diseno?.nodos.find(n => n.tipo === TIPO_NODO.marco)?.inclinacion ?? null
}

/** Cambia la forma del marco sin tocar travesaños ni cristales; `null` lo deja recto. */
export function cambiarInclinacionDisenoPropio(
  diseno: DisenoPropioModulo, inclinacion: InclinacionMarco | null,
): DisenoPropioModulo {
  return {
    nodos: diseno.nodos.map(nodo => {
      if (nodo.tipo !== TIPO_NODO.marco) return nodo
      const { inclinacion: _anterior, ...recto } = nodo
      return inclinacion ? { ...recto, inclinacion: { ...inclinacion } } : recto
    }),
  }
}
