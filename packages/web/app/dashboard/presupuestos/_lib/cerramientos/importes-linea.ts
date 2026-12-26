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

/** Material, ajustes manuales y cargos adicionales por unidad de cerramiento; comisión opcional. */
export function importesLineaCerramiento(resultado: ResultadoCerramientoV1,
  cantidad: string, manoObra: PreparacionManoObra, comisionPorc: string | null = null,
  /** `Total Cargos` por unidad; null si alguno está sin valorar. */
  cargos: string | null = '0.00',
) {
  const filas = manoObra.estado === 'PREPARADA' ? manoObra.filas : []
  const moCompleta = manoObra.estado === 'SIN_HORAS' ||
    (manoObra.estado === 'PREPARADA' && manoObra.valorable && filas.length > 0 &&
      filas.every(f => f.valoracionCompleta && f.importe != null))
  const total = totalLineaCerramiento(resultado.ventaMateriales, cantidad,
    [{ completo: cargos !== null, importe: cargos },
      ...(moCompleta ? filas.map(f => ({ completo: true, importe: f.importe! })) : [{ completo: false, importe: null }])])
  const material = resultado.ventaMateriales.importe
  // Con un cargo sin valorar no hay precio: el de la ventana sola parecería el definitivo.
  const precioUnitario = material === null || cargos === null ? null
    : resultado.ventaMateriales.completo && moCompleta
      ? filas.reduce((s, f) => sumarDecimal(s, f.importe!, 2), sumarDecimal(material, cargos, 2))
      : material
  // `Sumar Comisión` de la cabecera: sobre el precio unitario y el total de la línea, despiece en base.
  const conComision = (v: string | null) => v === null || !comisionPorc ? v : precioConComision(v, comisionPorc)
  return { precioUnitario: conComision(precioUnitario), total: conComision(total.importe), valoracionCompleta: total.completo }
}
