import { describe, expect, it } from 'vitest'
import {
  asignarCargosModulo, cargosDelConjunto, cargosModuloValidos, crearConfiguracionCerramiento, eliminarElementoCerramiento,
  esConfiguracionCerramiento, insertarModuloEnAnclaje, anclajeLateral, moduloDesdePlantilla, plantillaDiseno, type CargoModulo,
} from './index.ts'

const cargo = (cambios: Partial<CargoModulo> = {}): CargoModulo => ({ articuloCodigo: 'GM653', descripcion: '', tipoMetraje: 'ML',
  acabadoCodigo: 'L', cantidad: '2', anchoMm: '', largoMm: '1550', precio: '11.17', respetarPrecio: false, ...cambios })
const una = () => crearConfiguracionCerramiento(plantillaDiseno('C2')!)
const dos = () => insertarModuloEnAnclaje(una(), moduloDesdePlantilla(plantillaDiseno('C2')!), anclajeLateral(una())!)

describe('cargos adicionales de un elemento', () => {
  it('se guardan en su elemento y la configuración sigue siendo válida', () => {
    const base = dos()
    const c = asignarCargosModulo(base, base.modulos[1]!.id, [cargo()])
    expect(c.modulos[0]!.cargos).toBeUndefined()
    expect(c.modulos[1]!.cargos).toEqual([cargo()])
    expect(esConfiguracionCerramiento(c)).toBe(true)
    expect(esConfiguracionCerramiento(JSON.parse(JSON.stringify(c)))).toBe(true)
  })
  it('una ventana sola pasa a composición explícita; sin cargos no cambia nada', () => {
    const base = una()
    expect(asignarCargosModulo(base, 'modulo-1', [])).toBe(base)
    expect(asignarCargosModulo(base, 'otro', [cargo()])).toBe(base)
    const c = asignarCargosModulo(base, 'modulo-1', [cargo()])
    expect(c.version).toBe(3)
    expect(asignarCargosModulo(c, 'modulo-1', []).modulos[0]).not.toHaveProperty('cargos')
  })
  it('se borran con su elemento', () => {
    const base = dos()
    const c = base.modulos.reduce((a, m, i) => asignarCargosModulo(a, m.id, [cargo({ cantidad: String(i + 1) })]), base)
    expect(cargosDelConjunto(c).map(x => x.cantidad)).toEqual(['1', '2'])
    expect(cargosDelConjunto(eliminarElementoCerramiento(c, c.modulos[1]!.id)!).map(x => x.cantidad)).toEqual(['1'])
  })
  it('rechaza lo que no tiene su forma y los cargos fuera de la composición v3', () => {
    for (const malo of [[], 'GM653', [null], [{ ...cargo(), precio: 11.17 }], [{ ...cargo(), respetarPrecio: 'no' }],
      [{ ...cargo(), regla: { minimo: 'x' } }], Array.from({ length: 51 }, () => cargo())])
      expect(cargosModuloValidos(malo)).toBe(false)
    const base = una()
    expect(esConfiguracionCerramiento({ ...base, modulos: [{ ...base.modulos[0], cargos: [cargo()] }] })).toBe(false)
  })
})
