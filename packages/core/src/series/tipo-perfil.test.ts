import { describe, expect, it } from 'vitest'
import { seriesDelTipo } from './tipo-perfil.ts'

// Listas leídas en Productor (capturas del 24/12/2026).
const CORREDERAS = (
  'CRHP GMALGSL65 GMBASTIDOR GMC30056 GMC30060 GMC300FI GMC300J56 GMC300J60 GMC400 ' +
  'GMC800 GMC800D GMCGOS GMIBIZA GMPC100 GMPC100R GMPC110E GMPC110ER GMPC135E ' +
  'GMPC135ET GMPC135M GMPC135ME GMPC135R GMPC135T GMPC350FI GMPC60 GMPC65 GMPC70 ' +
  'GMPC76 GMPC76R GMPCGOS GMPCM').split(' ')
const PRACTICABLES = (
  'ELEGANTPVC GMA100 GMA350 GMA50 GMA5016 GMA50R GMA55 GMA55C16 GMA6016 ' +
  'GMA60RL GMA65 GMA65OHS GMA65OPT GMA65OPTC16 GMA75 GMA75C16 GMA76 GMA81 ' +
  'GMAP GMAPF').split(' ')
const OTRAS = ['GMI60RL', 'GMM100', 'GMM350', 'GMM55', 'GMPMU', 'GMPU']
const TODAS = [...CORREDERAS, ...PRACTICABLES, ...OTRAS]

describe('series del tipo de la estructura', () => {
  it('correderas de 90º, puertas correderas y perimetrales: las 31 de Productor', () => {
    expect(CORREDERAS).toHaveLength(31)
    expect(seriesDelTipo(TODAS, 'C')).toEqual(CORREDERAS)
  })

  it('abatibles, oscilobatientes y balconeras: las 20 de Productor', () => {
    expect(PRACTICABLES).toHaveLength(20)
    expect(seriesDelTipo(TODAS, 'A')).toEqual(PRACTICABLES)
  })

  it('mallorquinas, plegables y pivotantes tienen las suyas', () => {
    expect(seriesDelTipo(TODAS, 'M')).toEqual(['GMM100', 'GMM350', 'GMM55'])
    expect(seriesDelTipo(TODAS, 'P')).toEqual(['GMPMU', 'GMPU'])
    expect(seriesDelTipo(TODAS, 'I')).toEqual(['GMI60RL'])
  })

  it('sin tipo no restringe y una serie desconocida no se descarta', () => {
    expect(seriesDelTipo(TODAS, null)).toEqual(TODAS)
    expect(seriesDelTipo(['GMC400', 'NUEVA'], 'A')).toEqual(['NUEVA'])
  })

  it('no ofrece series de otro tipo aunque sean las únicas', () => {
    expect(seriesDelTipo(['GMM100', 'GMM55'], 'A')).toEqual([])
  })
})
