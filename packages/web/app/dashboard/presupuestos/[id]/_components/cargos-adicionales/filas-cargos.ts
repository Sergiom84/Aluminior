/** Estado de la tabla `Cargos Adic.` en pantalla. Puro: el precio definitivo lo pone el servidor. */
import { totalCargos, valorarCargo, type CargoAdicional, type ReglaMetraje } from '@aluminior/core/precios'

export interface CargoPantalla {
  articuloCodigo: string; descripcion: string; tipoMetraje: string; acabadoCodigo: string
  cantidad: string; anchoMm: string; largoMm: string; precio: string; respetarPrecio: boolean
  /** Mínimo, múltiplos y recargos de la ficha. No viaja al servidor: allí se vuelve a leer. */
  regla?: ReglaMetraje | null
}
export interface FilaCargos extends CargoPantalla { clave: number; aviso: string | null }

export const cargoVacio = (): CargoPantalla => ({ articuloCodigo: '', descripcion: '', tipoMetraje: '', acabadoCodigo: '',
  cantidad: '1', anchoMm: '', largoMm: '', precio: '', respetarPrecio: false })

const conArticulo = (filas: readonly CargoPantalla[]) => filas.filter(f => f.articuloCodigo.trim())

/** Lo que recibe el servidor. Las filas sin artículo no son cargos. */
export const serializarCargos = (filas: readonly CargoPantalla[]) => JSON.stringify(conArticulo(filas).map(f => ({
  articuloCodigo: f.articuloCodigo.trim(), acabadoCodigo: f.acabadoCodigo, cantidad: f.cantidad, anchoMm: f.anchoMm,
  largoMm: f.largoMm, precio: f.precio, respetarPrecio: f.respetarPrecio })))

const DECIMAL = /^\d+(\.\d+)?$/
const numero = (texto: string) => DECIMAL.test(texto) ? texto : null
const aCargo = (f: CargoPantalla): CargoAdicional => ({ ...f, cantidad: numero(f.cantidad), anchoMm: numero(f.anchoMm),
  largoMm: numero(f.largoMm), precio: numero(f.precio) })

export function calcularFila(fila: CargoPantalla): { metraje: string | null; total: string | null } {
  if (!fila.tipoMetraje) return { metraje: null, total: null }
  const r = valorarCargo(aCargo(fila))
  return { metraje: r.metraje, total: r.importe }
}

/** Null si alguna fila está sin valorar: el total no se enseña como si faltar fuera cero. */
export const totalFilas = (filas: readonly CargoPantalla[]) => totalCargos(conArticulo(filas).map(aCargo)).importe
