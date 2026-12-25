/**
 * Mosquiteras (familia 053) y persianas (familia 052) vendidas sueltas.
 *
 * En Productor son una estructura más: llevan la comisión sumada del presupuesto,
 * también sobre su cargo `VARIOS` (EMP0016, copia del 13/11/2026: 19 de 19 líneas
 * sin precio manual). En Aluminior se dan de alta como artículo.
 */
import { precioConComision, sumarDecimal } from '@aluminior/core/precios'

export const FAMILIAS_ELEMENTO_SUELTO = ['052', '053'] as const

/**
 * Minutos de `MOCOMP` de cada persiana suelta contrastada: las motorizadas llevan 15
 * (11 de 11 líneas); COM017, ninguno (22 de 22). Otro código queda sin precio.
 */
const MINUTOS_PERSIANA: Readonly<Record<string, number>> = { COM005: 15, COM009: 15, COM017: 0 }

export const PERSIANAS_SUELTAS: readonly string[] = Object.keys(MINUTOS_PERSIANA)
/** Modelos M2 que admiten un cargo VARIOS en la entrada de artículos. */
export const ELEMENTOS_SUELTOS_CON_CARGO: readonly string[] = [...PERSIANAS_SUELTAS, 'PSM001', 'PSM002', 'PSM003']

/** Minutos de montaje del elemento suelto, o null si no tiene valoración contrastada. */
export function minutosElementoSuelto(codigo: string, familia: string | null): number | null {
  if (familia === '053') return 0
  return familia === '052' ? MINUTOS_PERSIANA[codigo] ?? null : null
}

/** Precio de línea: base más cargo `VARIOS`; la comisión solo si es un elemento suelto. */
export function precioLineaArticulo(e: { precio: string; cargo: string | null; comision: string | null }): string {
  const conCargo = e.cargo === null ? e.precio : sumarDecimal(e.precio, e.cargo, 2)
  return e.comision === null ? conCargo : precioConComision(conCargo, e.comision)
}
