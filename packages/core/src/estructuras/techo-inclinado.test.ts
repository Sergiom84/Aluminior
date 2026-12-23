import { describe, expect, it } from 'vitest'
import { crearConfiguracionCerramiento } from './cerramiento.ts'
import { plantillaDiseno } from './diseno.ts'
import {
  actualizarDisenoPropioModuloCerramiento, cambiarInclinacionDisenoPropio, disenoPropioModuloValido, dividirHuecoDisenoPropio,
  inclinacionDisenoPropio, plantillaDisenoPropioModulo, sembrarDisenoPropioModulo,
} from './diseno-propio-cerramiento.ts'
import { geometriaCerramiento } from './geometria-cerramiento.ts'
import { contornoBajoTecho } from './techo-inclinado.ts'

const base = crearConfiguracionCerramiento(plantillaDiseno('0')!)
const modulo = base.modulos[0]!
const recto = sembrarDisenoPropioModulo(modulo)!
const inclinado = cambiarInclinacionDisenoPropio(recto, { baja: 'derecha', caidaMm: 300 })

describe('lado inclinado en la configuración del cerramiento', () => {
  it('se guarda en el marco, se conserva al reabrir y al dividir, y se quita dejando el diseño recto', () => {
    const guardada = actualizarDisenoPropioModuloCerramiento(base, modulo.id, inclinado)
    expect(inclinacionDisenoPropio(sembrarDisenoPropioModulo(guardada.modulos[0]!)!)).toEqual({ baja: 'derecha', caidaMm: 300 })
    const dividido = dividirHuecoDisenoPropio(inclinado, 0, { posicion: 'VI', tipoCota: 0, huecos: 3 })
    expect(inclinacionDisenoPropio(dividido)).toEqual({ baja: 'derecha', caidaMm: 300 })
    expect(cambiarInclinacionDisenoPropio(inclinado, null)).toEqual(recto)
  })

  it('rechaza una caída que no cabe, un lado desconocido y la inclinación fuera del marco', () => {
    const valido = (d: unknown) => disenoPropioModuloValido(d, 1200, 1200)
    expect(valido(inclinado)).toBe(true)
    expect(valido(cambiarInclinacionDisenoPropio(recto, { baja: 'derecha', caidaMm: 1200 }))).toBe(false)
    expect(valido({ nodos: recto.nodos.map(n => n.id === 0 ? { ...n, inclinacion: { baja: 'arriba', caidaMm: 300 } } : n) })).toBe(false)
    expect(valido({ nodos: recto.nodos.map(n => n.id === 1 ? { ...n, inclinacion: { baja: 'derecha', caidaMm: 300 } } : n) })).toBe(false)
  })

  it('la plantilla usa las medidas de fabricación cuando difieren', () => {
    const con = { ...modulo, disenoPropio: inclinado }
    expect(plantillaDisenoPropioModulo(con)?.[0]?.formulaLargo).toBe('1200')
    expect(plantillaDisenoPropioModulo(con, { anchoMm: 1000, altoMm: 1100 })?.slice(0, 2).map(f => f.formulaLargo)).toEqual(['1100', '800'])
    expect(plantillaDisenoPropioModulo(con, { anchoMm: 1000, altoMm: 310 })).toBeNull()
  })

  it('dibuja el marco con el lado derecho más corto y deja sin tapa el recto', () => {
    const g = geometriaCerramiento(actualizarDisenoPropioModuloCerramiento(base, modulo.id, inclinado)).modulos[0]!
    expect(contornoBajoTecho(g.rect, g.rect, g.techo!)).toEqual([
      { x: 0, y: 0 }, { x: 1200, y: 300 }, { x: 1200, y: 1200 }, { x: 0, y: 1200 },
    ])
    expect(geometriaCerramiento(base).modulos[0]).not.toHaveProperty('techo')
  })
})
