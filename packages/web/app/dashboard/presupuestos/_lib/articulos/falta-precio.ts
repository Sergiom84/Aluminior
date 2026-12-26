/**
 * Qué impide valorar un artículo suelto o uno de sus cargos.
 *
 * Distingue la falta de PRECIO, que se arregla dando de alta un PVP, de la falta
 * de REGLA o de datos, que ningún PVP nuevo resuelve.
 */
import { ESCALA_PVP_CATALOGO, normalizarAcabado, resolverPorAcabado } from '@aluminior/core/precios'

export interface PiezaSinPvp {
  articulo: string
  descripcion: string
  acabado: string
  tipoMetraje: string
  /** Metros, m² o unidades por unidad de línea. */
  metraje: string
}

export interface Falta {
  /** Texto del aviso, sin el código del artículo. */
  motivo: string
  /** Lo que se podría valorar con solo un precio. Null si falta la regla o un dato. */
  pieza: PiezaSinPvp | null
  /** Un PVP nuevo en la tarifa, para ese artículo y acabado, lo resuelve. */
  tarifable: boolean
}

export const sinRegla = (motivo: string): Falta => ({ motivo, pieza: null, tarifable: false })

/**
 * Acabado con el que un PVP nuevo daría precio, o null si no lo daría: ya lo hay,
 * hay genéricos contradictorios o falta elegir acabado entre los tarifados.
 */
export function acabadoTarifable(
  filas: readonly { acabadoCodigo: string; precio: string }[], solicitado: string | null,
): string | null {
  const estado = resolverPorAcabado(filas.map(f => ({ acabadoCodigo: f.acabadoCodigo, valor: f.precio })),
    solicitado, ESCALA_PVP_CATALOGO).estado
  if (estado !== 'SIN_PRECIO') return null
  if (solicitado !== null) return normalizarAcabado(solicitado)
  return filas.length ? null : 'UNI'
}

export const textoSinPrecio = (acabado: string) => acabado === 'UNI' ? 'sin precio' : `sin precio en ${acabado}`

export function textoSinRegla(tipoMetraje: string): string {
  return `sin regla de cálculo por ${tipoMetraje === 'ML' ? 'metro' : tipoMetraje === 'M2' ? 'm²' : tipoMetraje}`
}
