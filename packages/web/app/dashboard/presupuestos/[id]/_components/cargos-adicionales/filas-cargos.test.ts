import { describe, expect, it } from 'vitest'
import { calcularFila, cargoVacio, serializarCargos, totalFilas } from './filas-cargos.ts'

const varios = { ...cargoVacio(), articuloCodigo: 'VARIOS', tipoMetraje: 'UD', precio: '150', respetarPrecio: true }
const guia = { ...cargoVacio(), articuloCodigo: 'GM653', tipoMetraje: 'ML', acabadoCodigo: 'VS', cantidad: '2', largoMm: '1550', precio: '13.49' }

describe('filas de cargos', () => {
  it('calcula metraje, total y suma', () => {
    expect(calcularFila(guia)).toEqual({ metraje: '3.100', total: '41.82' })
    expect(totalFilas([varios, guia])).toBe('191.82')
  })
  it('una fila sin precio deja el total sin valorar', () => expect(totalFilas([varios, { ...guia, precio: '' }])).toBeNull())
  it('una fila en blanco no es un cargo', () => {
    expect(serializarCargos([cargoVacio()])).toBe('[]')
    expect(totalFilas([varios, cargoVacio()])).toBe('150.00')
  })
})
