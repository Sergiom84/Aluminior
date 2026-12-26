/**
 * Los `Cargos Adic.` de cada elemento como filas de su despiece.
 *
 * Productor graba cada cargo como una línea más del despiece del elemento
 * (`VPresupuestosLin.OrigenCargoAdicionalSN`), con artículo, acabado, cantidad,
 * medidas e importe (ensayo T10 §9, D6, en la 0017). El precio de la línea ya
 * suma los cargos: la fila los detalla, no los vuelve a sumar, y no lleva coste
 * porque no se conoce. No forma parte del snapshot valorado; se deriva de los
 * cargos que este guarda en su configuración.
 */
import { valorarCargo } from '../precios/cargos-adicionales.ts'
import type { CargoModulo } from './cargos-modulo.ts'
import type { PiezaSnapshotCerramiento, ResultadoCerramientoV1 } from './resultado-cerramiento/tipos.ts'

/** Valor de `funcion` que distingue la fila de un cargo de una pieza de la receta. */
export const FUNCION_CARGO = 'CARGO'

export interface FilaDespieceCargo {
  moduloId: string
  /** Posición del cargo dentro de su elemento, desde 1. */
  numero: number
  /** Importe por unidad de cerramiento; null si al cargo le falta algún dato. */
  importe: string | null
  pieza: PiezaSnapshotCerramiento
}

function importeDe(cargo: CargoModulo): string | null {
  return valorarCargo({ ...cargo, cantidad: cargo.cantidad || null, anchoMm: cargo.anchoMm || null,
    largoMm: cargo.largoMm || null, precio: cargo.precio || null }).importe
}

/** Cada fila sigue a las piezas de su elemento, con los ordinales siguientes. */
export function despieceDeCargos(
  resultado: Pick<ResultadoCerramientoV1, 'configuracion' | 'origenes'>,
): FilaDespieceCargo[] {
  return resultado.configuracion.modulos.flatMap(modulo => {
    const origen = resultado.origenes.find(o => o.origen.tipo === 'MODULO' && o.origen.id === modulo.id)
    if (!origen || !modulo.cargos?.length) return []
    const primero = Math.max(-1, ...origen.piezas.map(p => p.ordinal)) + 1
    return modulo.cargos.map((cargo, indice): FilaDespieceCargo => ({
      moduloId: modulo.id, numero: indice + 1, importe: importeDe(cargo),
      pieza: {
        ordinal: primero + indice, articuloCodigo: cargo.articuloCodigo,
        acabadoCodigo: cargo.acabadoCodigo || null, unidad: cargo.tipoMetraje || null,
        cantidad: cargo.cantidad || '0', largoCorteMm: cargo.largoMm || null, anchoCorteMm: cargo.anchoMm || null,
        anguloIzquierdo: null, anguloDerecho: null, funcion: FUNCION_CARGO, posicionTrabajo: null,
        costeUnitario: null, costeTotal: null,
      },
    }))
  })
}
