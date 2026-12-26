import { describe, expect, it } from 'vitest'
import { esquemaAltaLinea } from '../lineas/esquema-linea.ts'
import { campoCargos } from './esquema.ts'

const fila = { articuloCodigo: 'GM653', acabadoCodigo: 'VS', cantidad: '2', anchoMm: '', largoMm: '1550', precio: '', respetarPrecio: false }
const leer = (...filas: unknown[]) => campoCargos.safeParse(JSON.stringify(filas))

describe('campo de cargos adicionales', () => {
  it('distingue no enviado de vaciado', () => {
    expect(campoCargos.parse(undefined)).toBeUndefined()
    expect(campoCargos.parse('[]')).toEqual([])
  })
  it('normaliza los huecos; sin cantidad es 0, como Productor', () => {
    expect(leer({ ...fila, cantidad: '' }).data).toEqual([{ ...fila, cantidad: '0', anchoMm: null, precio: null }])
  })
  it.each([[{ cantidad: '-1' }], [{ largoMm: '1,5' }], [{ precio: 'x' }], [{ articuloCodigo: ' ' }], [{ respetarPrecio: true }], [{ otro: 1 }]])(
    'rechaza %o', cambio => expect(leer({ ...fila, ...cambio }).success).toBe(false))
  it('rechaza lo que no es una lista', () => expect(campoCargos.safeParse('{mal').success).toBe(false))
  it('el alta no admite PVP manual y cargos a la vez', () => {
    const base = { presupuestoId: '00000000-0000-4000-8000-000000000001', tipo: 'ARTICULO', codigo: 'COM005', cantidad: '1', precioUnitarioManual: '80' }
    expect(esquemaAltaLinea.safeParse(base).success).toBe(true)
    expect(esquemaAltaLinea.safeParse({ ...base, cargosAdicionales: JSON.stringify([fila]) }).success).toBe(false)
    expect(esquemaAltaLinea.safeParse({ ...base, cargoVarios: '50' }).success).toBe(false)
  })
})
