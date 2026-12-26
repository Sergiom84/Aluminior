import { describe, expect, it } from 'vitest'
import { ELEMENTOS_SUELTOS_CON_CARGO, minutosElementoSuelto, precioLineaArticulo } from './elemento-suelto.ts'

describe('elemento suelto', () => {
  it('ofrece cargo VARIOS en las mosquiteras M2 y persianas sueltas contrastadas', () => {
    expect(ELEMENTOS_SUELTOS_CON_CARGO).toContain('PSM001')
    expect(ELEMENTOS_SUELTOS_CON_CARGO).toContain('PSM002')
    expect(ELEMENTOS_SUELTOS_CON_CARGO).toContain('COM017')
    expect(ELEMENTOS_SUELTOS_CON_CARGO).not.toContain('PSM004')
  })
  it('solo admite mosquiteras y las persianas contrastadas', () => {
    expect(minutosElementoSuelto('PSM001', '053')).toBe(0)
    expect(minutosElementoSuelto('COM017', '052')).toBe(0)
    expect(minutosElementoSuelto('COM009', '052')).toBe(15)
    expect(minutosElementoSuelto('COM018', '052')).toBeNull()
    expect(minutosElementoSuelto('COM009', '001')).toBeNull()
    expect(minutosElementoSuelto('PSM001', null)).toBeNull()
  })
  it('los dieciséis cajones llevan 15 minutos y admiten cargos', () => {
    for (let n = 1; n <= 16; n++) {
      const codigo = `COM${String(n).padStart(3, '0')}`
      expect(minutosElementoSuelto(codigo, '052')).toBe(15)
      expect(ELEMENTOS_SUELTOS_CON_CARGO).toContain(codigo)
    }
  })
  it('la comisión se aplica al precio con su cargo (EMP0016: 260394 y 260513)', () => {
    expect(precioLineaArticulo({ precio: '142.4300', cargo: '50.00', comision: '3.00' })).toBe('198.20')
    expect(precioLineaArticulo({ precio: '42.3600', cargo: '30.00', comision: '10.00' })).toBe('79.60')
  })
  it('sin comisión conserva el precio y suma el cargo', () => {
    expect(precioLineaArticulo({ precio: '70.9500', cargo: null, comision: null })).toBe('70.9500')
    expect(precioLineaArticulo({ precio: '70.9500', cargo: '50.00', comision: null })).toBe('120.95')
  })
})
