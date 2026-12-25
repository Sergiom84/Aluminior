import { describe, expect, it } from 'vitest'
import { precioConComision } from './comision.ts'

describe('precioConComision', () => {
  it('multiplica el precio de línea por 1 + comisión / 99,99, como Productor', () => {
    expect(precioConComision('905.62', '-10')).toBe('815.05')
    expect(precioConComision('796.22', '10')).toBe('875.85')
    expect(precioConComision('100.00', '5')).toBe('105.00')
    // Líneas reales de EMP0016.
    expect(precioConComision('786.98', '-50')).toBe('393.45')
    expect(precioConComision('2343.36', '15')).toBe('2694.90')
    expect(precioConComision('1983.97', '20')).toBe('2380.80')
    expect(precioConComision('1381.86', '-10')).toBe('1243.66')
  })
  it('sin comisión deja el precio y rechaza un factor negativo', () => {
    expect(precioConComision('12.345', null)).toBe('12.35')
    expect(precioConComision('12.30', '0')).toBe('12.30')
    expect(() => precioConComision('10', '-150')).toThrow()
  })
})
