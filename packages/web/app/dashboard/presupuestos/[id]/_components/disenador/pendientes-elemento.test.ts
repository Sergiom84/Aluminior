import { describe, expect, it } from 'vitest'
import {
  asignarMaterialesModulos, crearConfiguracionCerramiento, insertarModuloEnAnclaje, moduloDesdePlantilla, plantillaDiseno,
  UNIONES_VISUALES,
} from '@aluminior/core/estructuras'
import type { Borradores } from '../use-borradores-cerramiento.ts'
import { motivoSinGuardar, seriesQueNoSirven } from './pendientes-elemento.ts'

const dos = () => insertarModuloEnAnclaje(crearConfiguracionCerramiento(plantillaDiseno('C2')!),
  moduloDesdePlantilla(plantillaDiseno('2O')!), { moduloId: 'modulo-1', lado: 'derecha' })
const motivo = (modulos: Borradores['modulos'] = {}, uniones: Borradores['uniones'] = {}) => motivoSinGuardar(dos(), { modulos, uniones }, UNIONES_VISUALES)

describe('por qué no se puede guardar', () => {
  it('nombra el elemento y lo que falta', () => {
    expect(motivoSinGuardar(null, { modulos: {}, uniones: {} }, UNIONES_VISUALES)).toBe('Falta elegir una estructura.')
    expect(motivo({ 'modulo-2': { anchoMm: NaN, altoMm: NaN } })).toBe('Elemento 1 · 2O: falta el ancho y el alto.')
    expect(motivo({ 'modulo-1': { vidrioCodigo: 'V4124' } })).toBe('Elemento 0 · C2: hay cambios sin aplicar.')
    expect(motivo({}, { 'union-1': { codigo: 'U' } })).toBe('Unión 2: hay cambios sin aplicar.')
    expect(motivo()).toBeNull()
  })
})

describe('serie que no sirve al modelo', () => {
  const validas = { C2: ['GMC400'], '2O': ['GMA350'] }
  it('avisa del elemento que hereda una serie de otro tipo y calla si lleva la suya', () => {
    expect(seriesQueNoSirven(dos(), 'GMA350', validas)).toEqual([
      'Elemento 0 · C2: la serie GMA350 no sirve para este modelo.'])
    expect(seriesQueNoSirven(asignarMaterialesModulos(dos(), ['modulo-1'], { serieCodigo: 'GMC400' }), 'GMA350', validas)).toEqual([])
  })
  it('sin datos de la estructura no inventa un fallo', () => {
    expect(seriesQueNoSirven(dos(), 'GMA350', undefined)).toEqual([])
    expect(seriesQueNoSirven(dos(), 'GMA350', { C2: [] })).toEqual([])
  })
})
