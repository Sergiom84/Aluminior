import { describe, expect, it } from 'vitest'
import { herrajesDeRejilla } from './rejilla-herraje.ts'

/** Productor, 0017, C2 GMC400: una rejilla con 1, 2, 12 (HU315) y 13, 15, 980 (GMC400). */
describe('rejilla de Opc.Herraje', () => {
  it('junta las opciones del conjunto de la serie con las de cada herraje', () => {
    expect(herrajesDeRejilla(['GMC400', 'HU315'], 'GMC400')).toEqual([{ codigo: 'HU315', conjuntos: ['GMC400', 'HU315'] }])
    expect(herrajesDeRejilla(['GMA350', 'GM0004', 'GM0001'], 'GMA350')).toEqual([
      { codigo: 'GM0004', conjuntos: ['GMA350', 'GM0004'] },
      { codigo: 'GM0001', conjuntos: ['GMA350', 'GM0001'] },
    ])
  })

  it('sin herraje aparte, o sin conjunto de serie, cada conjunto va solo', () => {
    expect(herrajesDeRejilla(['GMC400'], 'GMC400')).toEqual([{ codigo: 'GMC400', conjuntos: ['GMC400'] }])
    expect(herrajesDeRejilla(['HU315', 'HU316'], 'GMC400')).toEqual([
      { codigo: 'HU315', conjuntos: ['HU315'] }, { codigo: 'HU316', conjuntos: ['HU316'] },
    ])
  })
})
