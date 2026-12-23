import type { ResultadoCerramientoV1 } from '@aluminior/core/estructuras'
import { precioConComision, sumarDecimal, totalLineaCerramiento } from '@aluminior/core/precios'
import type { PreparacionManoObra } from '../mano-obra/preparar-mano-obra.ts'

/** PVP tecleado por el operador: manda sobre el cálculo y ya incluye la comisión. */
export function importesPvpManual(precioUnitario: string, cantidad: number) {
  return {
    precioUnitario,
    total: (Math.round(Number(precioUnitario) * cantidad * 100) / 100).toFixed(2),
    valoracionCompleta: true,
  }
}

/** Material y ajustes manuales por unidad de cerramiento; comisión opcional. */
export function importesLineaCerramiento(resultado: ResultadoCerramientoV1,
  cantidad: string, manoObra: PreparacionManoObra, comisionPorc: string | null = null,
) {
  const filas = manoObra.estado === 'PREPARADA' ? manoObra.filas : []
  const moCompleta = manoObra.estado === 'SIN_HORAS' ||
    (manoObra.estado === 'PREPARADA' && manoObra.valorable && filas.length > 0 &&
      filas.every(f => f.valoracionCompleta && f.importe != null))
  const total = totalLineaCerramiento(resultado.ventaMateriales, cantidad,
    moCompleta ? filas.map(f => ({ completo: true, importe: f.importe! })) : [{ completo: false, importe: null }])
  const precioUnitario = resultado.ventaMateriales.completo && resultado.ventaMateriales.importe !== null && moCompleta
    ? filas.reduce((s, f) => sumarDecimal(s, f.importe!, 2), resultado.ventaMateriales.importe)
    : resultado.ventaMateriales.importe
  // `Sumar Comisión` de la cabecera: sobre el precio unitario y el total de la línea, despiece en base.
  const conComision = (v: string | null) => v === null || !comisionPorc ? v : precioConComision(v, comisionPorc)
  return { precioUnitario: conComision(precioUnitario), total: conComision(total.importe), valoracionCompleta: total.completo }
}
