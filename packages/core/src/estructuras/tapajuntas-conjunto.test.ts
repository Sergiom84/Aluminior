import { describe, expect, it } from 'vitest'
import { importeFila } from '../precios/importe-fila.ts'
import { despiezarTapajuntasContorno } from '../despiece/linea-catalogo/tapajuntas-contorno.ts'
import type { CatalogoLinea, FilaPlantillaCatalogo } from '../despiece/linea-catalogo/tipos.ts'
import type { ConfiguracionCerramientoV3, ModuloCerramiento, UnionCerramiento } from './cerramiento.ts'
import { contornoCerramiento } from './contorno-cerramiento.ts'
import { asignarTapajuntasConjunto, ID_TAPAJUNTAS_CONJUNTO } from './tapajuntas-conjunto.ts'
import { esConfiguracionCerramiento } from './validar-configuracion-cerramiento.ts'
import { VERSION_COMPOSICION_CERRAMIENTO } from './versiones-cerramiento.ts'

// Plantilla sintética con la forma de GMT002: un perfil por lado, escuadras y mano de obra.
const fila = (f: Partial<FilaPlantillaCatalogo> & Pick<FilaPlantillaCatalogo, 'articulo'>): FilaPlantillaCatalogo => ({
  id: 0, componente: null, funcion: null, cantidad: 1, posicionTrabajo: null, tipoHoja: null, mano: null, hoja: 0,
  disVidrio: null, referenciaLargo: null, referenciaAncho: null, formulaLargo: null, formulaAncho: null,
  formulaReferenciaLargo: null, formulaReferenciaAncho: null, grupo: null, grupoIzquierdo: null, grupoDerecho: null,
  grupoSuperior: null, grupoInferior: null, gruposAdicionales: [], perfilAdicional: null, formulaSeleccion: null, ...f,
})
const perfil = (funcion: string, formulaLargo: string, formulaSeleccion: string) =>
  fila({ articulo: 'PERFIL', funcion, formulaLargo, formulaSeleccion })
const plantilla = [
  perfil('TAPDE', 'L+CAJ+2*30,00', 'G3O0'), perfil('TAP', 'A+2*30,00', 'G1O0'),
  perfil('TAPINF', 'A+2*30,00', 'G2O0'), perfil('TAPIZ', 'L+CAJ+2*30,00', 'G4O0'),
  fila({ articulo: 'ESCUADRA', funcion: 'ESC', cantidad: 4 }), fila({ articulo: 'MOX', funcion: 'MO', cantidad: 0 }),
]
const tipos: Record<string, string> = { PERFIL: 'ML', ESCUADRA: 'UD', MOX: 'UD' }
const catalogo = { plantilla: e => e === 'TX' ? plantilla : [],
  articulo: c => tipos[c] ? { codigo: c, tipoMetraje: tipos[c]!, componente: null, grosorAcristalar: 0,
    dobleAcristalamiento: false, generico: false } : null,
} as Pick<CatalogoLinea, 'plantilla' | 'articulo'> as CatalogoLinea
const accesorio = { estructura: 'TX', acabado: 'L', opciones: ['G1O0', 'G2O0', 'G3O0', 'G4O0'] }

const modulo = (id: string, anchoMm: number, altoMm: number, anclaje?: ModuloCerramiento['anclaje']): ModuloCerramiento =>
  ({ id, estructuraCodigo: '0', anchoMm, altoMm, ...(anclaje ? { anclaje } : {}) })
const union = (id: string, grosorMm: number, longitudMm: number): UnionCerramiento =>
  ({ id, codigo: 'U', grosorMm, longitudMm })
const composicion = (modulos: ModuloCerramiento[], uniones: UnionCerramiento[] = []): ConfiguracionCerramientoV3 =>
  ({ version: VERSION_COMPOSICION_CERRAMIENTO, repartoUniones: 'PIEZAS', modulos, uniones })

const enL = composicion([
  modulo('modulo-1', 765, 2065),
  modulo('modulo-2', 595, 1075, { moduloId: 'modulo-1', lado: 'derecha', unionId: 'union-1' }),
], [union('union-1', 1, 2065)])

const cortes = (configuracion: ConfiguracionCerramientoV3, opciones = accesorio.opciones) =>
  despiezarTapajuntasContorno(catalogo, { ...accesorio, opciones }, contornoCerramiento(configuracion).tramos)

describe('tapajuntas del conjunto', () => {
  it('en un rectángulo da la plantilla: cuatro lados con su margen y cuatro escuadras', () => {
    const r = cortes(composicion([modulo('modulo-1', 900, 2185)]))
    expect(r.incidencias).toEqual([])
    expect(r.filas.map(f => [f.articulo, f.funcion, f.largoMm, f.cantidad])).toEqual([
      ['PERFIL', 'TAPDE', 2245, 1], ['PERFIL', 'TAP', 960, 1], ['PERFIL', 'TAPINF', 960, 1],
      ['PERFIL', 'TAPIZ', 2245, 1], ['ESCUADRA', 'ESC', null, 4], ['MOX', 'MO', null, 0],
    ])
  })

  it('en una L sigue el contorno: seis tramos, el margen se anula en la esquina entrante y seis escuadras', () => {
    const contorno = contornoCerramiento(enL)
    expect([contorno.anchoMm, contorno.altoMm, contorno.tramos.length]).toEqual([1360, 2065, 6])
    const r = cortes(enL)
    const largos = (funcion: string) => r.filas.filter(f => f.funcion === funcion).map(f => f.largoMm).sort((a, b) => a! - b!)
    expect(largos('TAP')).toEqual([1420])
    expect(largos('TAPINF')).toEqual([595, 825])
    expect(largos('TAPDE')).toEqual([990, 1135])
    expect(largos('TAPIZ')).toEqual([2125])
    expect(r.filas.find(f => f.funcion === 'ESC')!.cantidad).toBe(6)
  })

  it('con un fijo arriba y otro elemento debajo más estrecho une los lados alineados', () => {
    const contorno = contornoCerramiento(composicion([
      modulo('modulo-1', 1625, 825),
      modulo('modulo-2', 372, 1505, { moduloId: 'modulo-1', lado: 'abajo', unionId: 'union-1' }),
      modulo('modulo-3', 880, 1505, { moduloId: 'modulo-2', lado: 'derecha', unionId: 'union-2' }),
    ], [union('union-1', 1, 1625), union('union-2', 1, 1505)]))
    expect(contorno.tramos.map(t => [t.lado, t.largoMm])).toEqual([
      ['superior', 1625], ['derecha', 1505], ['derecha', 825], ['inferior', 373], ['inferior', 1252], ['izquierda', 2330],
    ])
  })

  it('rellena el hueco de una unión que separa y no cuenta el elemento invisible', () => {
    const separada = { ...composicion([
      modulo('modulo-1', 600, 1000),
      modulo('modulo-2', 600, 1000, { moduloId: 'modulo-1', lado: 'derecha', unionId: 'union-1' }),
    ], [union('union-1', 40, 1000)]) }
    delete separada.repartoUniones
    expect(contornoCerramiento(separada).tramos.map(t => t.largoMm)).toEqual([1240, 1000, 1240, 1000])
    const hueco = composicion([enL.modulos[0]!, { ...enL.modulos[1]!, invisible: true }], [...enL.uniones])
    expect(contornoCerramiento(hueco)).toMatchObject({ anchoMm: 765, altoMm: 2065 })
  })

  it('factura el largo exacto de cada tramo, sin redondear a centímetros', () => {
    const perfiles = cortes(enL).filas.filter(f => f.articulo === 'PERFIL')
    expect(perfiles.every(f => f.metrajeExacto)).toBe(true)
    const tarifa = { tipoMetraje: 'ML', pvp: 2.22, multiploAnchoCm: 0, multiploLargoCm: 0, minimo: 0, incrementos: [] }
    expect(importeFila({ cantidad: 1, largoMm: 575.5, anchoMm: null, metrajeExacto: true }, tarifa))
      .toMatchObject({ metraje: 0.5755, importe: 1.28 })
  })

  it('omite el lado desmarcado sin cambiar el resto', () => {
    const r = cortes(enL, ['G1O0', 'G2O1', 'G3O0', 'G4O0'])
    expect(r.filas.filter(f => f.funcion === 'TAPINF')).toEqual([])
    expect(r.filas.filter(f => f.articulo === 'PERFIL')).toHaveLength(4)
  })
})

describe('tapajuntas del conjunto en la configuración', () => {
  const tapajuntas = { estructuraCodigo: 'GMT002' }
  const conSinDibujo = (configuracion: ConfiguracionCerramientoV3) =>
    ({ ...configuracion, modulos: configuracion.modulos.map(m => ({ ...m, estructuraCodigo: '2O' })) })

  it('se admite en v3 y se puede quitar', () => {
    const puesta = asignarTapajuntasConjunto(conSinDibujo(composicion([modulo('modulo-1', 900, 1200)])), tapajuntas)
    expect(puesta.tapajuntas).toEqual(tapajuntas)
    expect(esConfiguracionCerramiento(puesta)).toBe(true)
    expect(asignarTapajuntasConjunto(puesta, null)).not.toHaveProperty('tapajuntas')
  })

  it('no descuenta hueco, no vale en versiones anteriores ni deja usar su identidad', () => {
    const base = conSinDibujo(composicion([modulo('modulo-1', 900, 1200)]))
    expect(esConfiguracionCerramiento({ ...base, tapajuntas: { ...tapajuntas, descontarHueco: true } })).toBe(false)
    expect(esConfiguracionCerramiento({ ...base, version: 1, tapajuntas })).toBe(false)
    expect(esConfiguracionCerramiento({ ...base,
      modulos: [{ ...base.modulos[0]!, id: ID_TAPAJUNTAS_CONJUNTO }] })).toBe(false)
  })
})
