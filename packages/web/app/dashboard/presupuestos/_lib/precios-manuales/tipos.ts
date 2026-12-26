import type { FilaValorable, UnidadPrecioManual } from '@aluminior/core/precios'

export interface PiezaPendientePrecio {
  articulo: string
  descripcion: string
  acabado: string
  /** Unidad del artículo en el catálogo: la única que admite guardar en la tarifa. */
  unidadCatalogo: string
  unidades: UnidadPrecioManual[]
  filas: FilaValorable[]
  /** Artículos sueltos y cargos: a qué se aplica el precio. */
  detalle?: string
  /** Un PVP en la tarifa no lo resolvería: solo admite precio en este presupuesto. */
  soloObra?: true
  /** Artículos y cargos: metraje ya calculado por unidad de línea, uno por pieza, y cantidad de la línea. */
  medida?: { metrajes: number[]; cantidad: number }
}

export interface LineaPendientePrecio {
  lineaId: string
  articuloLinea: string
  /** La línea tiene precio: sus piezas sin PVP se valoraron a 0 €, como en Productor. */
  aCero: boolean
  /** Lo que resuelve un PVP en la tarifa. Vacío en un artículo suelto al que le falta la regla. */
  piezas: PiezaPendientePrecio[]
  /** Solo en líneas de artículo: qué falta y qué se pide si el precio es solo para este presupuesto. */
  suelto?: { motivo: string; obra: PiezaPendientePrecio[]; pvpManual: boolean }
}

/** Piezas que se valoran con cada destino. */
export const piezasPara = (linea: LineaPendientePrecio, destino: 'TARIFA' | 'OBRA') =>
  destino === 'OBRA' ? linea.suelto?.obra ?? linea.piezas : linea.piezas.filter(p => !p.soloObra)
