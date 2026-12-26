import { describe, expect, it } from 'vitest'
import type { CargoModulo } from './cargos-modulo.ts'
import { despieceDeCargos, FUNCION_CARGO } from './despiece-cargos.ts'
import { snapshotSintetico } from './resultado-cerramiento/snapshot.fixture.ts'

const cargo = (cambios: Partial<CargoModulo>): CargoModulo => ({ articuloCodigo: 'GM653', descripcion: 'GUIA', tipoMetraje: 'ML',
  acabadoCodigo: 'L', cantidad: '2', anchoMm: '', largoMm: '1550', precio: '11.17', respetarPrecio: false, ...cambios })
const PANEL = cargo({ articuloCodigo: 'PAN16', tipoMetraje: 'M2', cantidad: '1', anchoMm: '800', largoMm: '2000', precio: '63',
  regla: { minimo: 0.5, multiploAnchoCm: 0, multiploLargoCm: 0, incrementos: [] } })

function con(porModulo: Record<string, CargoModulo[]>) {
  const r = snapshotSintetico()
  return { ...r, configuracion: { ...r.configuracion, modulos: r.configuracion.modulos.map(m =>
    porModulo[m.id] ? { ...m, cargos: porModulo[m.id] } : m) } }
}

describe('cargos como filas del despiece (ensayo T10 §9)', () => {
  it('cada uno va detrás de las piezas de su elemento, con su importe y sin coste', () => {
    const filas = despieceDeCargos(con({ 'modulo-1': [cargo({})], 'modulo-2': [PANEL, cargo({ acabadoCodigo: '' })] }))
    expect(filas.map(f => [f.moduloId, f.numero, f.pieza.ordinal, f.pieza.articuloCodigo, f.importe])).toEqual([
      ['modulo-1', 1, 1, 'GM653', '34.63'], ['modulo-2', 1, 1, 'PAN16', '100.80'], ['modulo-2', 2, 2, 'GM653', '34.63']])
    expect(filas[0]!.pieza).toEqual({ ordinal: 1, articuloCodigo: 'GM653', acabadoCodigo: 'L', unidad: 'ML', cantidad: '2',
      largoCorteMm: '1550', anchoCorteMm: null, anguloIzquierdo: null, anguloDerecho: null, funcion: FUNCION_CARGO,
      posicionTrabajo: null, costeUnitario: null, costeTotal: null })
    expect(filas[1]!.pieza).toMatchObject({ largoCorteMm: '2000', anchoCorteMm: '800', unidad: 'M2' })
    expect(filas[2]!.pieza.acabadoCodigo).toBeNull()
  })

  it('un cargo incompleto también es una fila, sin importe; sin cargos no hay filas', () => {
    expect(despieceDeCargos(con({ 'modulo-1': [cargo({ largoMm: '', precio: '' })] }))[0])
      .toMatchObject({ importe: null, pieza: { largoCorteMm: null, cantidad: '2' } })
    expect(despieceDeCargos(snapshotSintetico())).toEqual([])
  })
})
