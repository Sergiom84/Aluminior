/**
 * Comisión de documento sumada al precio de línea (pestaña `Gastos` de la
 * cabecera de Productor: `Comisión` % y `Sumar Comisión`).
 *
 * Evidencia EMP0016: con `SumarComisionSN`, el `Precio` de cada línea es la suma
 * de su despiece por (1 + `ComisionPorc` / 99,99), en estructuras y GRUPO; el
 * despiece conserva los importes base y sin `SumarComisionSN` el factor es 1.
 * El divisor es 99,99 y no 100: con él salen exactas 143 de 149 líneas con
 * comisión de la copia del 13/11/2026; con 100, 63. Ejemplos: 2.343,36 € con
 * 15 % son 2.694,90 € y 786,98 € con -50 % son 393,45 €.
 */
import { compararDecimal, dividirDecimal, multiplicarDecimal, normalizarDecimal, sumarDecimal, type Decimal } from './decimal.ts'

const DIVISOR_COMISION = '99.99'

export function precioConComision(precio: Decimal, comisionPorc: Decimal | null | undefined, escala = 2): Decimal {
  if (!comisionPorc || compararDecimal(comisionPorc, '0') === 0) return normalizarDecimal(precio, escala)
  const factor = sumarDecimal('1', dividirDecimal(normalizarDecimal(comisionPorc, 4), DIVISOR_COMISION, 10), 10)
  if (compararDecimal(factor, '0') < 0) throw new Error('Comisión por debajo del -100 %')
  return multiplicarDecimal(precio, factor, escala)
}
