import { describe, expect, it } from 'vitest'
import { actualizarModuloCerramiento, crearConfiguracionCerramiento, type ConfiguracionCerramiento } from './cerramiento.ts'
import { insertarModuloEnAnclaje, type LadoAnclaje } from './composicion-cerramiento.ts'
import { plantillaDiseno } from './diseno.ts'
import { eliminarElementoCerramiento } from './eliminar-modulo.ts'
import { sincronizarLongitudesUniones } from './longitud-uniones.ts'

const longitudes = (c: ConfiguracionCerramiento) => c.uniones.map(u => u.longitudMm)

function medir(c: ConfiguracionCerramiento, id: string, anchoMm: number, altoMm: number): ConfiguracionCerramiento {
  return sincronizarLongitudesUniones(c, actualizarModuloCerramiento(c, id, { anchoMm, altoMm }))
}

function colgar(c: ConfiguracionCerramiento, codigo: string, moduloId: string, lado: LadoAnclaje): ConfiguracionCerramiento {
  const pieza = { estructuraCodigo: codigo, anchoMm: 1200, altoMm: 1200 }
  return sincronizarLongitudesUniones(c, insertarModuloEnAnclaje(c, pieza, { moduloId, lado }))
}

/** Fijo 400 x 1660 y corredera 1120 x 1360 a su derecha, como en el presupuesto 260090. */
function parejaInicial(): ConfiguracionCerramiento {
  const base = crearConfiguracionCerramiento(plantillaDiseno('0')!)
  const fijo = { ...base, modulos: [{ ...base.modulos[0], anchoMm: 400, altoMm: 1660 }] }
  return medir(colgar(fijo, '2O', 'modulo-1', 'derecha'), 'modulo-2', 1120, 1360)
}

/** Con el fijo de 300 colgado de la corredera y el segundo fijo a su derecha. */
function montajeCompleto(): ConfiguracionCerramiento {
  const conBajo = medir(colgar(parejaInicial(), '0', 'modulo-2', 'abajo'), 'modulo-3', 1120, 300)
  return medir(colgar(conBajo, '0', 'modulo-2', 'derecha'), 'modulo-4', 400, 1660)
}

describe('la longitud propuesta de la unión sigue a la geometría', () => {
  it('mide el lado común al redimensionar, como Productor', () => {
    expect(longitudes(parejaInicial())).toEqual([1360])
  })

  it('baja con lo que cuelga de la pieza hasta la columna más corta', () => {
    const conBajo = medir(colgar(parejaInicial(), '0', 'modulo-2', 'abajo'), 'modulo-3', 1120, 300)

    expect(longitudes(conBajo)).toEqual([1660, 1120])
  })

  it('da la misma longitud a las dos uniones laterales del montaje observado', () => {
    expect(longitudes(montajeCompleto())).toEqual([1660, 1120, 1660])
  })

  it('vuelve al lado común al quitar la pieza colgada', () => {
    const conBajo = medir(colgar(parejaInicial(), '0', 'modulo-2', 'abajo'), 'modulo-3', 1120, 300)

    const sinBajo = sincronizarLongitudesUniones(conBajo, eliminarElementoCerramiento(conBajo, 'modulo-3')!)

    expect(longitudes(sinBajo)).toEqual([1360])
  })

  it('respeta la longitud puesta a mano mientras la unión junte las mismas piezas', () => {
    const inicial = parejaInicial()
    const aMano = { ...inicial, uniones: inicial.uniones.map(u => ({ ...u, longitudMm: 1100 })) }

    expect(longitudes(medir(aMano, 'modulo-2', 1120, 1500))).toEqual([1100])
  })

  it('no toca las líneas guardadas sin reparto en piezas', () => {
    const { repartoUniones: _sinReparto, ...antigua } = parejaInicial()

    expect(longitudes(medir(antigua, 'modulo-2', 1120, 1500))).toEqual([1360])
  })
})
