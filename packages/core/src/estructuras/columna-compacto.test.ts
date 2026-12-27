import { describe, expect, it } from 'vitest'
import { crearConfiguracionCerramiento, type ConfiguracionCerramiento } from './cerramiento.ts'
import { ajustarCajonesColumna, altoColumnaCompactoMm, alturaTotalCompactoMm } from './columna-compacto.ts'
import { insertarModuloEnAnclaje, type LadoAnclaje } from './composicion-cerramiento.ts'
import { plantillaDiseno } from './diseno.ts'
import { medidasFabricacionCerramiento } from './medidas-uniones.ts'
import { compactoAlElegir } from './opciones-compacto.ts'

type Paso = [de: number, lado: LadoAnclaje, anchoMm: number, altoMm: number]

function conjunto(primero: [number, number], pasos: Paso[], uniones: [string, number][] = []): ConfiguracionCerramiento {
  let config = crearConfiguracionCerramiento(plantillaDiseno('2O')!)
  config = { ...config, modulos: [{ ...config.modulos[0]!, anchoMm: primero[0], altoMm: primero[1] }] }
  for (const [de, lado, anchoMm, altoMm] of pasos) {
    config = insertarModuloEnAnclaje(config, { estructuraCodigo: '2O', anchoMm, altoMm },
      { moduloId: config.modulos[de]!.id, lado })
  }
  return { ...config, uniones: config.uniones.map((u, i) =>
    uniones[i] ? { ...u, codigo: uniones[i]![0], grosorMm: uniones[i]![1] } : { ...u, codigo: 'U', grosorMm: 1 }) }
}

const conCompacto = (config: ConfiguracionCerramiento, indices: number[], cajon?: number): ConfiguracionCerramiento => ({
  ...config, modulos: config.modulos.map((m, i) => indices.includes(i)
    ? { ...m, compacto: { ...compactoAlElegir('COM009', m.altoMm), ...(cajon ? { altoCajonMm: cajon } : {}) } } : m),
})
const cajones = (config: ConfiguracionCerramiento) => config.modulos.map(m => m.compacto?.altoCajonMm ?? null)

describe('columna del compacto (EMP0016)', () => {
  it('nDoc 871: cuenta la pieza unida por debajo; la columna vecina, sin unión propia, no', () => {
    const config = conjunto([1350, 1600], [[0, 'abajo', 2700, 1000], [0, 'derecha', 1350, 1600]])
    expect(altoColumnaCompactoMm(config, 'modulo-1')).toBe(2600)
    expect(altoColumnaCompactoMm(config, 'modulo-3')).toBe(1600)
  })

  it('nDoc 801 y 946: suma toda la cadena y una columna de hasta 1600 mantiene 155', () => {
    const tres = conjunto([900, 1000], [[0, 'abajo', 900, 600], [1, 'abajo', 900, 585]])
    expect(altoColumnaCompactoMm(tres, 'modulo-1')).toBe(2185)
    const antes = conCompacto(conjunto([1480, 1150], []), [0])
    const despues = insertarModuloEnAnclaje(antes, { estructuraCodigo: '0', anchoMm: 1480, altoMm: 400 },
      { moduloId: 'modulo-1', lado: 'abajo' })
    expect(cajones(ajustarCajonesColumna(antes, despues))).toEqual([155, null])
  })

  it('nDoc 822 y 881: con uniones finas la persiana mide la columna entera', () => {
    const config = conCompacto(conjunto([635, 1530], [[0, 'abajo', 2615, 900], [0, 'derecha', 1270, 1530]],
      [['U', 1], ['PSU001', 2]]), [0], 155)
    expect(alturaTotalCompactoMm(config, 'modulo-1')).toBe(2430)
  })

  it('nDoc 912: una ventana más baja que el cajón no lo descuenta', () => {
    const config = conCompacto(conjunto([2025, 180], [[0, 'abajo', 2025, 2320], [0, 'derecha', 210, 2500]],
      [['PSU001', 2], ['GMU038', 60]]), [0], 185)
    expect(alturaTotalCompactoMm(config, 'modulo-1')).toBe(2500)
  })

  it('un hueco invisible o una pieza con compacto propio cortan la columna', () => {
    const config = conjunto([1200, 1200], [[0, 'abajo', 1200, 1200]])
    expect(altoColumnaCompactoMm(conCompacto(config, [0, 1]), 'modulo-1')).toBe(1200)
  })
})

describe('presupuesto 260673 de Productor (24/12/2026)', () => {
  const dosArriba = conCompacto(conjunto([1200, 1200], [[0, 'derecha', 1200, 1200]], [['GMU041', 60]]), [0, 1])
  const completo = insertarModuloEnAnclaje(dosArriba, { estructuraCodigo: '2O', anchoMm: 1200, altoMm: 1200 },
    { moduloId: 'modulo-2', lado: 'abajo' })

  it('al colgar la tercera ventana, solo la persiana de su columna pasa a cajón de 185', () => {
    expect(cajones(dosArriba)).toEqual([155, 155])
    expect(cajones(ajustarCajonesColumna(dosArriba, completo))).toEqual([155, 185, null])
  })

  it('los cercos miden 1045, 995 y 1180, como el despiece impreso (13,48 ml)', () => {
    const config = ajustarCajonesColumna(dosArriba, completo)
    const unida = { ...config, uniones: config.uniones.map((u, i) => i === 1 ? { ...u, codigo: 'GMU040', grosorMm: 40 } : u) }
    const { modulos } = medidasFabricacionCerramiento(unida)
    expect(unida.modulos.map(m => modulos.get(m.id)!.altoMm - (m.compacto?.altoCajonMm ?? 0))).toEqual([1045, 995, 1180])
  })

  it('con las uniones puestas corrige solo la persiana a 2215 y la ventana de abajo a 1170', () => {
    const config = ajustarCajonesColumna(dosArriba, completo)
    expect(alturaTotalCompactoMm(config, 'modulo-1')).toBeUndefined()
    expect(alturaTotalCompactoMm(config, 'modulo-2')).toBe(2215)
    const unida = { ...config, uniones: config.uniones.map((u, i) => i === 1 ? { ...u, codigo: 'GMU040', grosorMm: 40 } : u) }
    const { modulos, uniones } = medidasFabricacionCerramiento(unida)
    expect([...modulos.values()].map(m => m.anchoMm)).toEqual([1170, 1170, 1170])
    expect([...uniones.values()].map(u => u.longitudMm)).toEqual([1200, 1170])
  })

  it('al quitarla vuelve a 155; un cajón elegido a mano no se toca', () => {
    const config = ajustarCajonesColumna(dosArriba, completo)
    expect(cajones(ajustarCajonesColumna(config, { ...dosArriba, modulos: dosArriba.modulos.map((m, i) =>
      ({ ...m, compacto: config.modulos[i]!.compacto })) }))).toEqual([155, 155])
    const manual = conCompacto(dosArriba, [1], 200)
    const tras = insertarModuloEnAnclaje(manual, { estructuraCodigo: '2O', anchoMm: 1200, altoMm: 1200 },
      { moduloId: 'modulo-2', lado: 'abajo' })
    expect(cajones(ajustarCajonesColumna(manual, tras))).toEqual([155, 200, null])
    const marcado = { ...completo, modulos: completo.modulos.map((m, i) =>
      i === 1 ? { ...m, compacto: { ...m.compacto!, cajonManual: true } } : m) }
    expect(cajones(ajustarCajonesColumna(dosArriba, marcado))).toEqual([155, 155, null])
  })
})
