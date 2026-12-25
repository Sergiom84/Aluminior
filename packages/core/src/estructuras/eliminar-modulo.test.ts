import { describe, expect, it } from 'vitest'
import {
  crearConfiguracionCerramiento, eliminarElementoCerramiento, esConfiguracionCerramiento, insertarModuloEnAnclaje,
  moduloDesdePlantilla, plantillaDiseno, posicionesCerramiento, type LadoAnclaje,
} from './index.ts'

const montar = (...piezas: [string, string, LadoAnclaje][]) => piezas.reduce((c, [codigo, moduloId, lado]) =>
  insertarModuloEnAnclaje(c, moduloDesdePlantilla(plantillaDiseno(codigo)!), { moduloId, lado }),
crearConfiguracionCerramiento(plantillaDiseno('C2')!))
const resumen = (c: ReturnType<typeof eliminarElementoCerramiento>) => c!.modulos.map((m) =>
  [m.id, m.estructuraCodigo, m.anclaje?.moduloId, m.anclaje?.lado])

describe('eliminar elementos del cerramiento', () => {
  it('quita el primero y deja el segundo en su sitio, con sus medidas y materiales', () => {
    const base = montar(['C2FI', 'modulo-1', 'derecha'])
    const c = { ...base, modulos: [base.modulos[0],
      { ...base.modulos[1], anchoMm: 1299, materiales: { serieCodigo: 'GMC400' } }] } as typeof base
    const r = eliminarElementoCerramiento(c, 'modulo-1')!
    expect(r.modulos).toHaveLength(1)
    expect(r.modulos[0]).toMatchObject({ id: 'modulo-2', estructuraCodigo: 'C2FI', anchoMm: 1299, materiales: { serieCodigo: 'GMC400' } })
    expect(r.modulos[0].anclaje).toBeUndefined()
    expect(r.uniones).toEqual([])
    expect(posicionesCerramiento(r).modulos.get('modulo-2')).toMatchObject({ x: 0, y: 0 })
    expect(esConfiguracionCerramiento(r)).toBe(true)
  })

  it('en una fila quita solo el primero y conserva la unión de los demás', () => {
    const base = montar(['2O', 'modulo-1', 'derecha'], ['0', 'modulo-2', 'derecha'])
    const r = eliminarElementoCerramiento(base, 'modulo-1')!
    expect(resumen(r)).toEqual([['modulo-2', '2O', undefined, undefined], ['modulo-3', '0', 'modulo-2', 'derecha']])
    expect(r.uniones).toEqual([base.uniones[1]])
    expect(esConfiguracionCerramiento(r)).toBe(true)
  })

  it('con ventanas a los dos lados las junta con una unión sin configurar', () => {
    const base = montar(['2O', 'modulo-1', 'derecha'], ['0', 'modulo-1', 'izquierda'])
    const r = eliminarElementoCerramiento(base, 'modulo-1')!
    expect(resumen(r)).toEqual([['modulo-2', '2O', undefined, undefined], ['modulo-3', '0', 'modulo-2', 'izquierda']])
    expect(r.uniones).toMatchObject([{ codigo: '', grosorMm: 20 }])
    expect(esConfiguracionCerramiento(r)).toBe(true)
  })

  it('con una a la derecha y otra debajo no pierde ninguna', () => {
    const r = eliminarElementoCerramiento(montar(['2O', 'modulo-1', 'derecha'], ['0', 'modulo-1', 'abajo']), 'modulo-1')!
    expect(resumen(r)).toEqual([['modulo-2', '2O', undefined, undefined], ['modulo-3', '0', 'modulo-2', 'abajo']])
    expect(esConfiguracionCerramiento(r)).toBe(true)
  })

  it('los demás se eliminan con lo que cuelga de ellos y el único no se elimina', () => {
    const base = montar(['2O', 'modulo-1', 'derecha'], ['0', 'modulo-2', 'derecha'])
    expect(resumen(eliminarElementoCerramiento(base, 'modulo-2'))).toEqual([['modulo-1', 'C2', undefined, undefined]])
    expect(eliminarElementoCerramiento(montar(), 'modulo-1')).toBeNull()
  })
})
