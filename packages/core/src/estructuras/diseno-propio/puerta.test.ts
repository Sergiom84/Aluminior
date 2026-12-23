import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { generarPlantillaDisenoPropio, TIPO_NODO } from '../../despiece/diseno-propio/index.ts'
import { generarPlantillaCatalogo, type NodoCatalogo } from '../diseno-catalogo.ts'
import { registrarCatalogoDiseno, type PlantillaDiseno } from '../diseno.ts'
import {
  cambiarHojaHuecoDisenoPropio, disenoReproduceCatalogo, dividirHuecoDisenoPropio, eliminarDivisionDisenoPropio,
  inspeccionarDisenoPropio, sembrarDisenoPropioModulo,
} from '../diseno-propio-cerramiento.ts'
import type { ModuloCerramiento } from '../cerramiento.ts'

const nodo = (id: number, tipo: number, padre: number, extra: Partial<NodoCatalogo> = {}): NodoCatalogo => ({
  id, tipo, padre, division: 0, posicion: 0, travesano: '', invisible: false, hoja: 0, numeroHoja: 0,
  tipoCota: 0, cota: 0, equidistantes: 0, marco: '', variantes: [], ...extra,
})
/** Forma de `1OP1FL`: puerta oscilobatiente (hoja 43) con fijo a la derecha. */
function puertaConFijo(): PlantillaDiseno {
  const r = generarPlantillaCatalogo({
    codigo: '1OP1FL', descripcion: 'PUERTA CON FIJO', familiaCodigo: '004', anchoMm: 1200, altoMm: 2100,
    cotas: [{ simbolo: 'F', nombre: null }],
    nodos: [
      nodo(0, 1, -1, { marco: 'PTA' }), nodo(1, 6, 0, { travesano: 'VD', division: 1, tipoCota: 1, cota: 300 }),
      nodo(2, 2, 0, { division: 1, posicion: 1 }), nodo(3, 2, 0, { division: 1, posicion: 2 }),
      nodo(4, 3, 2, { hoja: 43 }), nodo(5, 5, 4), nodo(6, 5, 3),
    ],
  })
  if (r.estado !== 'dibujable') throw new Error(r.motivos.join())
  return r.plantilla
}
const modulo = { id: 'm', estructuraCodigo: '1OP1FL', anchoMm: 1200, altoMm: 2100 } as ModuloCerramiento
const componentes = (nodos: Parameters<typeof generarPlantillaDisenoPropio>[0]['nodos']) => {
  const r = generarPlantillaDisenoPropio({ nodos })
  if (!r.ok) throw new Error(r.motivo)
  return r.filas.map(f => f.componente).filter(Boolean)
}

describe('diseño específico de una puerta', () => {
  beforeAll(() => registrarCatalogoDiseno([puertaConFijo()]))
  afterAll(() => registrarCatalogoDiseno([]))

  it('abrirlo conserva marco, travesaño, hoja y cerradura de puerta', () => {
    const d = sembrarDisenoPropioModulo(modulo)!
    expect(d.nodos.find(n => n.tipo === TIPO_NODO.marco)?.tipoMarco).toBe('PTA')
    expect(d.nodos.find(n => n.tipo === TIPO_NODO.travesano)?.clase).toBe('P')
    const c = componentes(d.nodos)
    expect(c).toEqual(expect.arrayContaining(['13', '14', '17M', '25P', '26P', '59', '133']))
    for (const ventana of ['12', '11', '10', '16', '25', '26', '58', '130']) expect(c).not.toContain(ventana)
  })

  it('los travesaños nuevos son de puerta y admite una hoja de ventana, como en el 260670', () => {
    let d = eliminarDivisionDisenoPropio(sembrarDisenoPropioModulo(modulo)!, 1)
    d = dividirHuecoDisenoPropio(d, 0, { posicion: 'HA', tipoCota: 2, cotaMm: 300 })
    const inspeccion = inspeccionarDisenoPropio(d, 1200, 2100)
    expect(inspeccion.puerta).toBe(true)
    const c = componentes(cambiarHojaHuecoDisenoPropio(d, inspeccion.huecos[1]!.regionId, { modo: 'hoja', tipoHoja: 5 }).nodos)
    expect(c).toEqual(expect.arrayContaining(['13', '14', '17M', '25', '26', '58', '130']))
    expect(c).not.toContain('16')
  })

  it('una estructura cuyo despiece no se reproduce no ofrece diseño específico', () => {
    const plantilla = puertaConFijo()
    const r = generarPlantillaDisenoPropio({ nodos: sembrarDisenoPropioModulo(modulo)!.nodos })
    if (!r.ok) throw new Error(r.motivo)
    expect(disenoReproduceCatalogo(plantilla, r.filas)).toBe(true)
    expect(disenoReproduceCatalogo(plantilla, r.filas.map(f => f.componente === '25P' ? { ...f, componente: '25PE' } : f))).toBe(false)
    registrarCatalogoDiseno([{ ...plantilla, disenoEspecifico: false }])
    expect(sembrarDisenoPropioModulo(modulo)).toBeNull()
    registrarCatalogoDiseno([plantilla])
  })
})
