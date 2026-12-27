import { describe, expect, it } from 'vitest'
import { detectarFaltantes } from './detectar.ts'

describe('detectarFaltantes', () => {
  it('lee la junta del aviso guardado de un GRUPO y no la repite', () => {
    const aviso = 'MODULO modulo-1, modulo-2: Valorado con avisos: junta QA-JUNTA sin artículo en catálogo: se omite como en Productor.'
    expect(detectarFaltantes([aviso, 'Valorado con avisos: junta QA-JUNTA sin artículo en catálogo: se omite como en Productor.']))
      .toEqual([{ codigo: 'QA-JUNTA', clase: 'junta' }])
  })

  it('reconoce junquillo, vidrio, asociación y pieza sin artículo', () => {
    expect(detectarFaltantes([
      'Importe incompleto: junquillo GM77 ausente del catálogo; vidrio V999 ausente del catálogo.',
      'asociación 84052: artículo GM5568 ausente del catálogo',
      'Unión union-1: GMU999: artículo ausente del catálogo',
    ])).toEqual([
      { codigo: 'GM77', clase: 'junquillo' }, { codigo: 'V999', clase: 'vidrio' },
      { codigo: 'GM5568', clase: 'artículo' }, { codigo: 'GMU999', clase: 'artículo' },
    ])
  })

  it('no confunde una serie ausente ni un texto sin faltantes', () => {
    expect(detectarFaltantes(['serie GM99 ausente del catálogo', 'Precio puesto a mano: PSG002.', null])).toEqual([])
  })
})

describe('marcador sin junquillos', () => {
  it('V1000 no es un artículo que falte', () => {
    expect(detectarFaltantes(['Valorado con avisos: junta V1000 sin artículo en catálogo: se omite como en Productor.'])).toEqual([])
  })
})
