import { multiplicarDecimal, restarDecimal, sumarDecimal, type Decimal } from '../precios/decimal.ts'

export interface ImportesDocumento {
  readonly subtotal: Decimal
  readonly descuentoPorc: Decimal
  readonly descuentoImporte: Decimal
  readonly baseImponible: Decimal
  readonly tipoIva: Decimal
  readonly cuotaIva: Decimal
  readonly total: Decimal
}

/** `porcentaje` de `importe`, redondeado al céntimo una sola vez. */
const porcentaje = (importe: Decimal, porc: Decimal): Decimal =>
  multiplicarDecimal(multiplicarDecimal(importe, porc, 4), '0.01', 2)

/**
 * Orden comprobado en las 233 facturas de 2026: suma de líneas → descuento
 * redondeado → base → IVA redondeado → total.
 */
export function calcularImportes(
  totales: readonly Decimal[], descuentoPorc: Decimal, tipoIva: Decimal,
): ImportesDocumento {
  const subtotal = totales.reduce((suma, total) => sumarDecimal(suma, total, 2), '0.00')
  const descuentoImporte = porcentaje(subtotal, descuentoPorc)
  const baseImponible = restarDecimal(subtotal, descuentoImporte, 2)
  const cuotaIva = porcentaje(baseImponible, tipoIva)
  return { subtotal, descuentoPorc, descuentoImporte, baseImponible, tipoIva, cuotaIva,
    total: sumarDecimal(baseImponible, cuotaIva, 2) }
}
