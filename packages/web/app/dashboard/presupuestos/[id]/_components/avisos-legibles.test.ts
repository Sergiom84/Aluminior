import { describe, expect, it } from 'vitest'
import type { ConfiguracionCerramiento } from '@aluminior/core/estructuras'
import { avisosLegibles } from './avisos-legibles.ts'

const JUNTA = 'junta QA-JUNTA sin artículo en catálogo: se omite como en Productor'
const VIDRIO = 'vidrio de 20 mm sin fila de acristalamiento: se omiten junquillo y juntas como en Productor'
const conf = { modulos: [{ id: 'modulo-1', estructuraCodigo: 'C2' }, { id: 'modulo-2', estructuraCodigo: '1' }],
  uniones: [{ id: 'union-1', codigo: 'U', unionCodigo: 'U' }] } as unknown as ConfiguracionCerramiento
const SIN_JUNTA = 'El precio no incluye la junta QA-JUNTA: no está en el catálogo.'

describe('avisos legibles de la línea', () => {
  it('nombra cada elemento cuando el aviso no es de todos', () => {
    expect(avisosLegibles(`MODULO modulo-1: Valorado con avisos: ${JUNTA}.; MODULO modulo-2: Valorado con avisos: ${VIDRIO}.`, conf))
      .toEqual(['Elemento 0 · C2: el precio no incluye la junta QA-JUNTA: no está en el catálogo.',
        'Elemento 1 · 1: el precio no incluye junquillo ni juntas: el catálogo no los tiene para un vidrio de 20 mm en esta serie.'])
  })

  it('no nombra a nadie si afecta a todos o no hay configuración', () => {
    const texto = `MODULO modulo-1, modulo-2: Valorado con avisos: ${JUNTA}.`
    expect(avisosLegibles(texto, conf)).toEqual([SIN_JUNTA])
    expect(avisosLegibles(texto)).toEqual([SIN_JUNTA])
  })

  it('las notas de la línea no se atribuyen al elemento', () => {
    expect(avisosLegibles(`MODULO modulo-1: Valorado con avisos: ${JUNTA}.; Colocación sin tarifa`, conf))
      .toEqual(['Elemento 0 · C2: el precio no incluye la junta QA-JUNTA: no está en el catálogo.', 'Colocación sin tarifa.'])
  })

  it('conserva el valor a 0 €, el importe incompleto y lo desconocido', () => {
    expect(avisosLegibles('UNION union-1: Valorado con avisos: sin PVP en su acabado, valorado a 0 € como en Productor: PSESQCOM en VS.', conf))
      .toEqual(['Unión 2: sin tarifa en su acabado, sumado a 0 €: PSESQCOM en VS.'])
    expect(avisosLegibles('Importe incompleto: la serie no resuelve X; GM1: sin PVP.'))
      .toEqual(['Sin importe: la serie no resuelve X; GM1: sin PVP.'])
    expect(avisosLegibles('MODULO modulo-1: GM487: sin PVP', conf)).toEqual(['Elemento 0 · C2: GM487: sin PVP.'])
  })

  it('dice que la hoja no está en el precio cuando el vidrio no cabe', () => {
    expect(avisosLegibles('MODULO modulo-1: Valorado con avisos: vidrio de 28 mm no cabe en la serie: la hoja se valora a 0 € como en Productor.', conf))
      .toEqual(['Elemento 0 · C2: el vidrio de 28 mm no cabe en la hoja de esta serie: el precio no incluye los perfiles de la hoja.'])
    expect(avisosLegibles('Valorado con avisos: vidrio de 28 mm no cabe en la serie.')).toEqual(['El vidrio de 28 mm no cabe en esta serie.'])
  })

  it('no avisa del marcador V1000, tampoco en líneas ya guardadas', () => {
    const marcador = 'junta V1000 sin artículo en catálogo: se omite como en Productor'
    expect(avisosLegibles(`Valorado con avisos: ${marcador}.`)).toEqual([])
    expect(avisosLegibles(`MODULO modulo-1: Valorado con avisos: ${marcador}; ${VIDRIO}.`, conf)).toHaveLength(1)
  })

  it('sin aviso no hay frases', () => expect(avisosLegibles(null)).toEqual([]))
})
