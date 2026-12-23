import { describe, expect, it } from 'vitest'
import { acabadoAccesoriosPorDefecto } from './acabado-accesorios-defecto.ts'

describe('acabado de accesorios por defecto', () => {
  it('una estructura simple en blanco usa L, lleve o no compacto', () => {
    expect(acabadoAccesoriosPorDefecto('L', 1)).toBe('L')
  })
  it('un GRUPO y los demás acabados usan UNI', () => {
    expect(acabadoAccesoriosPorDefecto('L', 2)).toBe('UNI')
    expect(acabadoAccesoriosPorDefecto('VS', 1)).toBe('UNI')
    expect(acabadoAccesoriosPorDefecto(null, 1)).toBe('UNI')
  })
})
