import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import {
  anclajeLateral, crearConfiguracionCerramiento, insertarModuloEnAnclaje, moduloDesdePlantilla, plantillaDiseno, UNIONES_VISUALES,
} from '@aluminior/core/estructuras'
import type { Borradores } from '../use-borradores-cerramiento.ts'

vi.mock('../../../_lib/consultar-cargo-action.ts', () => ({ consultarCargo: vi.fn(), consultarPrecioSuelto: vi.fn() }))

const { PanelInferior } = await import('./panel-inferior.tsx')
const { motivoSinGuardar } = await import('./pendientes-elemento.ts')
type Props = React.ComponentProps<typeof PanelInferior>

const una = crearConfiguracionCerramiento(plantillaDiseno('C2')!)
const dos = insertarModuloEnAnclaje(una, moduloDesdePlantilla(plantillaDiseno('C2')!), anclajeLateral(una)!)
const nada = vi.fn()

/** La barra inferior con el primer elemento elegido y, si se pide, el segundo a medias. */
function pintar(vista: Props['vista'], modulos: Borradores['modulos']) {
  const borradores = { modulos, uniones: {} }
  const pendientes = Object.keys(modulos).length > 0
  const edicion = { borradores, pendientes, error: null, editarModulo: nada, editarUnion: nada, aplicar: nada,
    aplicarATodosLosElementos: nada, aplicarATodasLasUniones: nada, descartar: nada, quitarComplemento: nada, limpiarError: nada }
  return renderToStaticMarkup(<PanelInferior presupuestoId="p" motivo={motivoSinGuardar(dos, borradores, UNIONES_VISUALES)}
    configuracion={dos} vista={vista} modulo={dos.modulos[0]!} union={null} edicion={edicion}
    historial={{ editar: nada, completar: nada }}
    mover={{ moviendo: null, movible: () => true, iniciar: nada, cancelar: nada }}
    catalogos={{ series: [], seriesPorEstructura: undefined, panelMosquiteras: null, catalogoUniones: UNIONES_VISUALES,
      cotasCatalogo: {}, complementosCatalogo: undefined, opcionesCatalogo: undefined,
      generales: { serieCodigo: null, vidrioCodigo: null }, acabados: [] }}
    opciones={null} preparada={null} onPreparar={nada} onArrastre={nada} onColocar={nada} onColocarSinDibujo={nada}
    onConfiguracion={nada} onLimpiarAviso={nada} onEliminar={nada} onDisenoPropio={nada} onSiguienteUnion={nada} />)
}

describe('barra inferior del diseñador', () => {
  const segundoSinMedidas = { [dos.modulos[1]!.id]: { anchoMm: NaN, altoMm: NaN } }
  it.each(['cargos', 'propiedades', 'tapajuntas'] as const)('desde %s nombra el otro elemento pendiente y lo que le falta', vista => {
    const html = pintar(vista, segundoSinMedidas)
    expect(html).toContain('<p role="status">Elemento 1 · C2: falta el ancho y el alto.</p>')
  })
  it('sin nada pendiente no hay aviso', () => expect(pintar('cargos', {})).not.toContain('role="status"'))
  it('cada vista enseña su panel', () => {
    expect(pintar('cargos', {})).toContain('id="panel-cargos"')
    expect(pintar('propiedades', {})).not.toContain('id="panel-cargos"')
  })
})
