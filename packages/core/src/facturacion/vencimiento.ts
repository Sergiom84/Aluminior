import { restarDecimal, sumarDecimal, type Decimal } from '../precios/decimal.ts'

export interface Vencimiento { readonly fecha: string; readonly importe: Decimal }

/** «Recibido a cuenta»: la suma de los apuntes del documento. */
export const recibidoACuenta = (importes: readonly Decimal[]): Decimal =>
  importes.reduce((suma, importe) => sumarDecimal(suma, importe, 2), '0.00')

function diaSiguiente(iso: string): string {
  const fecha = new Date(`${iso}T00:00:00Z`)
  fecha.setUTCDate(fecha.getUTCDate() + 1)
  return fecha.toISOString().slice(0, 10)
}

/**
 * Un vencimiento, al día siguiente de la factura, por total − recibido. Así en
 * 232 de las 233 facturas de 2026; la otra descuenta un anticipo facturado (F4).
 * No se recorta a 0: Productor guarda −0,01 € si se cobró un céntimo de más.
 */
export const vencimientoFactura = (
  factura: { readonly fecha: string; readonly total: Decimal }, cobros: readonly Decimal[],
): Vencimiento => ({ fecha: diaSiguiente(factura.fecha), importe: restarDecimal(factura.total, recibidoACuenta(cobros), 2) })
