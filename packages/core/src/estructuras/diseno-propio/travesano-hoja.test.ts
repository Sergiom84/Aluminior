import { afterEach, describe, expect, it } from 'vitest'
import { TIPO_COTA, TIPO_NODO } from '../../despiece/diseno-propio/index.ts'
import { generarPlantillaCatalogo, type NodoCatalogo } from '../diseno-catalogo.ts'
import { distribuirModuloCerramiento } from '../geometria-modulo-cerramiento.ts'
import { registrarCatalogoDiseno } from '../diseno.ts'
import {
  actualizarDisenoPropioModuloCerramiento, actualizarDivisionDisenoPropio, cambiarBarrotilloHuecoDisenoPropio,
  cambiarHojaHuecoDisenoPropio, cambiarVidrioHuecoDisenoPropio, crearConfiguracionCerramiento, crearConfiguracionSinDibujo,
  dividirHuecoDisenoPropio, eliminarDivisionDisenoPropio, esConfiguracionCerramiento, inspeccionarDisenoPropio,
  plantillaDiseno, sembrarDisenoPropioModulo, superficieHojaVisual,
} from '../index.ts'

const cfg = (codigo: string) => crearConfiguracionCerramiento(plantillaDiseno(codigo)!)
const partida = (codigo = '0', cotaMm = 300) => {
  const base = cfg(codigo), sembrado = sembrarDisenoPropioModulo(base.modulos[0]!)!
  const d = codigo === '0' ? cambiarHojaHuecoDisenoPropio(sembrado, 0, { modo: 'hoja', tipoHoja: 6 }) : sembrado
  const hojaId = inspeccionarDisenoPropio(d, 800, 2000).huecos[0]!.hojaId!
  return { base, entera: d, diseno: dividirHuecoDisenoPropio(d, hojaId, { posicion: 'HB', tipoCota: 2, cotaMm }) }
}

describe('travesaño dentro de la hoja en el editor', () => {
  it('parte el cristal, numera como Productor y mide cada parte', () => {
    const { diseno } = partida()
    expect(diseno.nodos.map(n => [n.id, n.tipo, n.contenidoEn])).toEqual([[0, 1, -1], [1, 3, 0], [2, 6, 1], [3, 4, 1], [4, 4, 1], [5, 5, 3], [6, 5, 4]])
    expect(diseno.nodos[2]).toMatchObject({ material: 'H', clase: 'V', tipoCota: TIPO_COTA.fija, cota: 300 })
    const i = inspeccionarDisenoPropio(diseno, 800, 2000)
    expect(i.valido).toBe(true)
    expect(i.divisiones).toMatchObject([{ enHoja: true, huecos: 2, cotaMm: 300, altoContenedorMm: 2000 }])
    expect(i.huecos.map(h => [h.contenido.modo, h.enHojaPartida, h.rectMm?.alto])).toEqual([['hoja', true, 1700], ['hoja', true, 300]])
  })

  it('los travesaños de hoja van después de todas las hojas de la pareja', () => {
    const { diseno } = partida('2O')
    const tipos = diseno.nodos.map(n => n.tipo)
    expect(tipos).toEqual([1, 6, 2, 2, 3, 3, 6, 4, 4, 5, 5, 5])
    expect(inspeccionarDisenoPropio(diseno, 1200, 1200).huecos).toHaveLength(3)
  })

  it('vidrio, barrotillo y apertura se cambian sin perder el travesaño', () => {
    const { diseno } = partida()
    const abajo = inspeccionarDisenoPropio(diseno, 800, 2000).huecos[1]!
    let d = cambiarVidrioHuecoDisenoPropio(diseno, abajo.regionSuperficieId, 'PAN16')
    d = cambiarBarrotilloHuecoDisenoPropio(d, abajo.regionSuperficieId, { horizontales: 1, verticales: 0 })
    d = cambiarHojaHuecoDisenoPropio(d, abajo.regionId, { modo: 'hoja', tipoHoja: 1, manilla: false })
    const i = inspeccionarDisenoPropio(d, 800, 2000)
    expect(i.huecos).toMatchObject([
      { vidrioPropio: null, barrotillo: null, contenido: { tipoHoja: 1, manilla: false } },
      { vidrioPropio: 'PAN16', barrotillo: { horizontales: 1, verticales: 0 } },
    ])
  })

  it('actualiza a equidistantes, ignora un vertical, rechaza una cota que no cabe y se elimina', () => {
    const { diseno, entera } = partida()
    const id = inspeccionarDisenoPropio(diseno, 800, 2000).divisiones[0]!.divisionId
    const tres = actualizarDivisionDisenoPropio(diseno, id, { tipoCota: 0, huecos: 3, posicion: 'VI' })
    expect(tres.nodos.filter(n => n.tipo === TIPO_NODO.travesano)).toMatchObject([{ posicion: 'HB', material: 'H' }, { posicion: 'HB', material: 'H' }])
    expect(tres.nodos.filter(n => n.tipo === TIPO_NODO.huecoHoja)).toHaveLength(3)
    expect(inspeccionarDisenoPropio(diseno, 800, 300).valido).toBe(false)
    expect(dividirHuecoDisenoPropio(entera, 1, { posicion: 'VI', tipoCota: 0 })).toBe(entera)
    expect(eliminarDivisionDisenoPropio(diseno, id).nodos).toEqual(entera.nodos)
  })

  it('se guarda en la línea y se dibuja a su altura', () => {
    const { base, diseno } = partida()
    const g = actualizarDisenoPropioModuloCerramiento(base, 'modulo-1', diseno), m = g.modulos[0]!
    expect(esConfiguracionCerramiento(g)).toBe(true)
    const [hueco] = distribuirModuloCerramiento({ ...m, anchoMm: 1000, altoMm: 2000 }, { x: 0, y: 0, ancho: 100, alto: 200 })
    if (hueco?.tipo !== 'hueco') throw new Error('Se esperaba una hoja')
    const s = superficieHojaVisual(hueco, hueco, 4)
    expect(s.travesanos).toEqual([{ id: 'division-2-1', x: 0, y: 168, ancho: 100, alto: 4 }])
    expect(s.cristales.map(c => c.rect.alto)).toEqual([168, 28])
  })
})

describe('estructura de catálogo con travesaño a cota fija (`3HO`)', () => {
  afterEach(() => registrarCatalogoDiseno([]))
  const nodo = (id: number, tipo: number, padre: number, extra: Partial<NodoCatalogo> = {}): NodoCatalogo => ({
    id, tipo, padre, division: 0, posicion: 0, travesano: '', invisible: false, hoja: 0, numeroHoja: 0,
    tipoCota: 0, cota: 0, equidistantes: 0, marco: tipo === 1 ? 'NOR' : '', variantes: [], ...extra,
  })
  const plantilla = (travesano = 'VI') => {
    const r = generarPlantillaCatalogo({ codigo: 'QA-3HO', descripcion: 'TRES HOJAS', familiaCodigo: '003', anchoMm: 1855, altoMm: 1415,
      claseTravesano: 'P', nodos: [
        nodo(0, 1, -1), nodo(1, 6, 0, { division: 1, travesano, tipoCota: 2, cota: 600 }),
        nodo(2, 2, 0, { division: 1, posicion: 1 }), nodo(3, 2, 0, { division: 1, posicion: 2 }),
        nodo(4, 3, 2, { hoja: 6 }), nodo(5, 5, 4), nodo(6, 3, 3, { hoja: 5 }), nodo(7, 5, 6),
      ] })
    if (r.estado !== 'dibujable') throw new Error(r.motivos.join())
    return r.plantilla
  }

  it('siembra la cota como fija, sin símbolo de línea, y admite cambiarla', () => {
    registrarCatalogoDiseno([plantilla()])
    const base = cfg('QA-3HO'), d = sembrarDisenoPropioModulo(base.modulos[0]!)!
    const t = d.nodos.find(n => n.tipo === TIPO_NODO.travesano)!
    expect(t).toMatchObject({ tipoCota: TIPO_COTA.fija, cota: 600, clase: 'P', posicion: 'VI' })
    expect(t.simbolo).toBeUndefined()
    const a750 = actualizarDivisionDisenoPropio(d, t.id, { cotaMm: 750 })
    expect(inspeccionarDisenoPropio(a750, 2380, 1135).huecos.map(h => h.rectMm?.ancho)).toEqual([750, 1630])
  })

  it('una cota fija horizontal no la mueve el FI de la línea', () => {
    registrarCatalogoDiseno([plantilla('HB')])
    const m = { ...cfg('QA-3HO').modulos[0]!, cotas: { FI: 200 } }
    const separador = distribuirModuloCerramiento(m, { x: 0, y: 0, ancho: 1855, alto: 1415 }, 10).find(e => e.tipo === 'separador')
    expect(separador?.y).toBe(1415 - 600 - 5)
    expect(sembrarDisenoPropioModulo(m)!.nodos.find(n => n.tipo === TIPO_NODO.travesano)).toMatchObject({ tipoCota: TIPO_COTA.fija, cota: 600 })
  })

  it('la línea guardada cuando no se dibujaba sigue valiendo y pierde la marca al darle diseño', () => {
    registrarCatalogoDiseno([plantilla()])
    const guardada = crearConfiguracionSinDibujo({ codigo: 'QA-3HO', anchoMm: 2380, altoMm: 1135 })
    expect(esConfiguracionCerramiento(guardada)).toBe(true)
    const d = sembrarDisenoPropioModulo(guardada.modulos[0]!)!
    const con = actualizarDisenoPropioModuloCerramiento(guardada, 'modulo-1', d)
    expect(con.modulos[0]).toHaveProperty('disenoPropio')
    expect(con.modulos[0]).not.toHaveProperty('sinDibujo')
    expect(esConfiguracionCerramiento(con)).toBe(true)
  })
})
