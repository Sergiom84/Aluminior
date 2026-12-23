import { afterAll, describe, expect, it } from 'vitest'
import { generarPlantillaCatalogo, type NodoCatalogo } from './diseno-catalogo.ts'
import { registrarCatalogoDiseno } from './diseno.ts'
import {
  actualizarDisenoPropioModuloCerramiento, actualizarDivisionDisenoPropio, cotasEfectivasModulo,
  crearConfiguracionCerramiento, dividirHuecoDisenoPropio, esConfiguracionCerramiento,
  inspeccionarDisenoPropio, plantillaDiseno, sembrarDisenoPropioModulo,
} from './index.ts'

const nodo = (id: number, tipo: number, padre: number, cambios: Partial<NodoCatalogo> = {}): NodoCatalogo => ({
  id, tipo, padre, division: 0, posicion: 0, travesano: '', invisible: false,
  hoja: 0, numeroHoja: 0, tipoCota: 0, cota: 0, equidistantes: 0,
  marco: tipo === 1 ? 'NOR' : '', variantes: [], ...cambios,
})

/** Hueco superior fijo e inferior con `HB` a cota variable, como el `2OFI` del catálogo. */
function plantilla2Ofi() {
  const generada = generarPlantillaCatalogo({
    codigo: '2OFI', descripcion: 'Sintética 2OFI', familiaCodigo: '001', anchoMm: 1250, altoMm: 2295,
    nodos: [
      nodo(0, 1, -1), nodo(1, 6, 0, { division: 1, travesano: 'HB', tipoCota: 1, cota: 300 }),
      nodo(2, 2, 0, { division: 1, posicion: 1 }), nodo(3, 2, 0, { division: 1, posicion: 2 }),
      nodo(4, 5, 2), nodo(5, 5, 3),
    ],
  })
  if (generada.estado !== 'dibujable') throw new Error('2OFI sintética no dibujable')
  return generada.plantilla
}

/** Módulo central del 260668: `2OFI` de 1.900 × 2.600 con el fijo de abajo a 1.000. */
describe('diseño propio en modelos con cota de línea distintos de 1OFI', () => {
  registrarCatalogoDiseno([plantilla2Ofi()])
  afterAll(() => registrarCatalogoDiseno([]))
  const inicial = crearConfiguracionCerramiento(plantillaDiseno('2OFI')!)
  const base = {
    ...inicial, modulos: inicial.modulos.map(m => ({ ...m, anchoMm: 1900, altoMm: 2600 })),
  }
  const modulo = base.modulos[0]!
  const sembrado = sembrarDisenoPropioModulo(modulo)!
  const division = inspeccionarDisenoPropio(sembrado, 1900, 2600, { FI: 300 }).divisiones[0]!
  const conCota = (cotaMm: number) => actualizarDivisionDisenoPropio(sembrado, division.divisionId, { cotaMm })

  it('acepta el diseño aunque la línea aún no tenga FI y escribe la medida en la línea', () => {
    expect(cotasEfectivasModulo(modulo)).toBeNull()
    const guardada = actualizarDisenoPropioModuloCerramiento(base, modulo.id, conCota(1000))
    expect(guardada).not.toBe(base)
    expect(guardada.modulos[0]!.disenoPropio).toBeDefined()
    expect(cotasEfectivasModulo(guardada.modulos[0]!)).toEqual({ FI: 1000 })
    expect(esConfiguracionCerramiento(guardada)).toBe(true)
  })

  it('valida con la medida nueva, no con la que tenía la línea', () => {
    const conLinea = { ...base, version: 3 as const, modulos: [{ ...modulo, cotas: { FI: 300 } }] }
    expect(actualizarDisenoPropioModuloCerramiento(conLinea, modulo.id, conCota(2600))).toBe(conLinea)
  })

  it('admite dividir el fijo de abajo', () => {
    const conFijo = conCota(1000)
    const fijo = inspeccionarDisenoPropio(conFijo, 1900, 2600, { FI: 1000 }).huecos.at(-1)!
    const partido = dividirHuecoDisenoPropio(conFijo, fijo.regionId, { posicion: 'VI', tipoCota: 0, huecos: 2 })
    const guardada = actualizarDisenoPropioModuloCerramiento(base, modulo.id, partido)
    expect(guardada.modulos[0]!.disenoPropio?.nodos).toHaveLength(partido.nodos.length)
  })
})
