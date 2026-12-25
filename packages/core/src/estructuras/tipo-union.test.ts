import { describe, expect, it } from 'vitest'
import { crearConfiguracionCerramiento, type ConfiguracionCerramiento } from './cerramiento.ts'
import { insertarModuloEnAnclaje, type LadoAnclaje } from './composicion-cerramiento.ts'
import { plantillaDiseno } from './diseno.ts'
import { medidasFabricacionCerramiento } from './medidas-uniones.ts'
import { compactoAlElegir } from './opciones-compacto.ts'
import { admiteTipoUnion, bloquesUnionInterior, compactosCompartidos } from './tipo-union.ts'
import { esConfiguracionCerramiento } from './validar-configuracion-cerramiento.ts'

type Paso = [de: number, lado: LadoAnclaje, anchoMm: number, grosorMm: number, tipo?: 'INTERIOR']
const CODIGO: Record<number, string> = { 1: 'U', 2: 'PSU001', 60: 'GMU038' }

function conjunto(anchoMm: number, pasos: Paso[]): ConfiguracionCerramiento {
  let config = crearConfiguracionCerramiento(plantillaDiseno('2O')!)
  config = { ...config, modulos: [{ ...config.modulos[0]!, anchoMm, altoMm: 1500 }] }
  for (const [de, lado, ancho] of pasos) {
    config = insertarModuloEnAnclaje(config, { estructuraCodigo: '0', anchoMm: ancho, altoMm: 1500 },
      { moduloId: config.modulos[de]!.id, lado })
  }
  return { ...config, uniones: config.uniones.map((u, i) => ({ ...u, codigo: CODIGO[pasos[i]![3]]!, grosorMm: pasos[i]![3],
    ...(pasos[i]![4] ? { tipo: pasos[i]![4] } : {}) })) }
}
const anchos = (c: ConfiguracionCerramiento) => [...medidasFabricacionCerramiento(c).modulos.values()].map(m => m.anchoMm)

describe('tipo de unión de Productor (EMP0016)', () => {
  it('nDoc 923: las tres piezas del módulo pierden 11,3 y la separada por el tubo exterior, 30', () => {
    expect(anchos(conjunto(600, [[0, 'derecha', 1330, 2, 'INTERIOR'], [1, 'derecha', 1330, 2, 'INTERIOR'], [2, 'derecha', 1100, 60]])))
      .toEqual([588.7, 1318.7, 1318.7, 1070])
  })

  it('nDoc 1176: un tubo también puede ser interior', () => {
    expect(anchos(conjunto(400, [[0, 'derecha', 1200, 60, 'INTERIOR'], [1, 'derecha', 1200, 1, 'INTERIOR'],
      [2, 'derecha', 1200, 60], [3, 'derecha', 200, 60, 'INTERIOR']]))).toEqual([369.7, 1169.7, 1169.7, 1155, 155])
  })

  it('nDoc 1075: lo que cuelga de una pieza sigue su ancho', () => {
    expect(anchos(conjunto(650, [[0, 'derecha', 1250, 60], [1, 'derecha', 1250, 2, 'INTERIOR'],
      [2, 'derecha', 1250, 2, 'INTERIOR'], [3, 'derecha', 1250, 2, 'INTERIOR'], [1, 'abajo', 1250, 1]])))
      .toEqual([620, 1241, 1241, 1241, 1241, 1241])
  })

  it('sin tipo, y en las filas colgadas, cada pieza pierde su mitad', () => {
    expect(anchos(conjunto(600, [[0, 'derecha', 1330, 2], [1, 'derecha', 1100, 60]]))).toEqual([599, 1299, 1070])
    const colgada = conjunto(3000, [[0, 'abajo', 500, 1], [1, 'derecha', 500, 2, 'INTERIOR'], [2, 'derecha', 500, 60, 'INTERIOR']])
    expect(bloquesUnionInterior(colgada)).toEqual([])
    expect(anchos(colgada)).toEqual([3000, 499, 469, 470])
    expect(colgada.uniones.map(u => admiteTipoUnion(colgada, u.id))).toEqual([false, false, false])
  })

  it('nDoc 1019: una sola persiana de 2500 cubre las dos ventanas', () => {
    const base = conjunto(1250, [[0, 'derecha', 1250, 2, 'INTERIOR']])
    const con = (indices: number[]) => ({ ...base, modulos: base.modulos.map((m, i) =>
      indices.includes(i) ? { ...m, compacto: compactoAlElegir('COM009', 1500) } : m) })
    const compartidos = (c: ConfiguracionCerramiento) => [...compactosCompartidos(c, medidasFabricacionCerramiento(c).modulos)]
    expect(compartidos(con([0]))).toEqual([
      ['modulo-1', { moduloId: 'modulo-1', anchoTotalMm: 2500 }], ['modulo-2', { moduloId: 'modulo-1', anchoTotalMm: 2500 }]])
    expect(compartidos(con([0, 1]))).toEqual([])
    const exterior = con([0])
    expect(compartidos({ ...exterior, uniones: exterior.uniones.map(({ tipo: _tipo, ...u }) => u) })).toEqual([])
  })

  it('solo admite el valor conocido', () => {
    const base = conjunto(1250, [[0, 'derecha', 1250, 2, 'INTERIOR']])
    expect(esConfiguracionCerramiento(base)).toBe(true)
    expect(esConfiguracionCerramiento({ ...base, uniones: base.uniones.map(u => ({ ...u, tipo: 'OTRO' })) })).toBe(false)
  })
})
