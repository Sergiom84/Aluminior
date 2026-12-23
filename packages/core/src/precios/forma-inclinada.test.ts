import { describe, expect, it } from 'vitest'
import { formaInclinadaDeSerie } from './forma-inclinada.ts'
import { importeFila, importeMetrajeSimple } from './importe-fila.ts'

describe('precio de la forma inclinada', () => {
  it('cobra el artículo de curva en su grupo de series y nada fuera de él', () => {
    expect(formaInclinadaDeSerie('GMA350', 1)).toEqual({ articulo: '104', pvp: 27.75 })
    expect(formaInclinadaDeSerie('ELEGANTPVC', 1)).toBeNull()
  })

  it('una tarifa sin precio en origen queda sin valorar, no a cero', () => {
    expect(formaInclinadaDeSerie('GMA350', 5)).toEqual({ articulo: '104', pvp: null })
  })
})

describe('medio céntimo con el metraje en precisión simple', () => {
  const junquillo = { tipoMetraje: 'ML', pvp: 2.55, multiploLargoCm: 0, multiploAnchoCm: 0, minimo: 0, incrementos: [] }
  const fila = { cantidad: 1, largoMm: 1902, anchoMm: null }

  it('baja solo si el metraje guardado queda por debajo (1,90 × 2,55 → 4,84)', () => {
    expect(importeFila({ ...fila, metrajeSimple: true }, junquillo).importe).toBe(4.84)
    expect(importeFila(fila, junquillo).importe).toBe(4.85)
    expect(importeMetrajeSimple(3.7, 2.55)).toBe(9.44)
    expect(importeMetrajeSimple(2.35, 2.55)).toBe(5.99)
  })
})
