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
 * Minutos de `MOCOMP` de una persiana suelta. Los cajones llevan 15, sin excepción, en las 76
 * líneas sueltas de EMP0013 a EMP0016: COM009 (41), COM005 (18), COM001 (14), COM013 (2) y
 * COM007 (1). COM017 es solo el paño: ninguno. Los 5 minutos de algunas líneas son de compactos
 * dentro de un grupo. Un código que no esté aquí queda sin precio.
 */
const CAJONES_CONTRASTADOS = ['COM001', 'COM005', 'COM007', 'COM009', 'COM013'] as const
/** Sin ventas sueltas: 15 minutos por analogía, aprobado por Sergio el 26/12/2026. */
const CAJONES_POR_ANALOGIA = ['COM002', 'COM003', 'COM004', 'COM006', 'COM008', 'COM010', 'COM011', 'COM012',
  'COM014', 'COM015', 'COM016'] as const
const MINUTOS_PERSIANA: Readonly<Record<string, number>> = {
  ...Object.fromEntries([...CAJONES_CONTRASTADOS, ...CAJONES_POR_ANALOGIA].map(codigo => [codigo, 15])), COM017: 0 }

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
