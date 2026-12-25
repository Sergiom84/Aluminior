import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import {
  actualizarDisenoPropioModuloCerramiento, cambiarHojaHuecoDisenoPropio, crearConfiguracionCerramiento,
  dividirHuecoDisenoPropio, inspeccionarDisenoPropio, plantillaDiseno, sembrarDisenoPropioModulo,
} from '@aluminior/core/estructuras'
import { DibujoCerramientoPdf } from '../../../pdf/dibujo-cerramiento.tsx'
import { MiniaturaCerramiento } from '../../miniatura-cerramiento.tsx'
import { DialogoDisenoPropio } from './dialogo-diseno-propio.tsx'
import { PanelHuecoDiseno } from './panel-hueco-diseno.tsx'
import { PanelTravesanoDiseno } from './panel-travesano-diseno.tsx'

vi.mock('../../../../_lib/vidrios/acciones.ts', () => ({ buscarVidrios: vi.fn(async () => []) }))

const base = crearConfiguracionCerramiento(plantillaDiseno('0')!)
const conHoja = cambiarHojaHuecoDisenoPropio(sembrarDisenoPropioModulo(base.modulos[0]!)!, 0, { modo: 'hoja', tipoHoja: 6 })
const partida = dividirHuecoDisenoPropio(conHoja, 1, { posicion: 'HB', tipoCota: 2, cotaMm: 300 })
const guardar = (diseno: typeof conHoja) => actualizarDisenoPropioModuloCerramiento(base, 'modulo-1', diseno)
const contar = (html: string, texto: string) => html.split(texto).length - 1
const nada = vi.fn()

describe('travesaño de hoja en `Diseño específico`', () => {
  const panel = (diseno: typeof conHoja) => renderToStaticMarkup(<PanelHuecoDiseno
    hueco={inspeccionarDisenoPropio(diseno, 1200, 1200).huecos[0]!} vidrioBase={null}
    onCambiarHoja={nada} onCambiarVidrio={nada} onCambiarBarrotillo={nada} onDividir={nada} />)

  it('ofrece partir una hoja solo en horizontal y deja de ofrecerlo cuando ya está partida', () => {
    const html = panel(conHoja)
    expect(html).toContain('Añadir travesaño en la hoja')
    expect(html).toContain('Horizontal (Abajo)')
    expect(html).not.toContain('Vertical (Izquierda)')
    expect(panel(partida)).not.toContain('Añadir travesaño')
  })

  it('el panel del travesaño de hoja no ofrece posiciones verticales', () => {
    const division = inspeccionarDisenoPropio(partida, 1200, 1200).divisiones[0]!
    const html = renderToStaticMarkup(<PanelTravesanoDiseno division={division} indice={1} valido onCambiar={nada} onEliminar={nada} />)
    expect(html).toContain('value="HA"')
    expect(html).not.toContain('value="VI"')
  })

  it('el diálogo lista los dos cristales y dibuja el travesaño', () => {
    const html = renderToStaticMarkup(<DialogoDisenoPropio modulo={guardar(partida).modulos[0]!} vidrioGeneral={null}
      onCerrar={nada} onAceptar={() => true} onRestablecer={() => true} />)
    expect(html).toContain('Hueco 2')
    expect(html).toContain('Travesaño 1')
    expect(contar(html, 'al-traverse')).toBe(1)
    expect(contar(html, 'al-glass')).toBe(2)
  })

  it('la miniatura y el PDF lo dibujan; sin travesaño no aparece', () => {
    const miniatura = (d: typeof conHoja) => contar(renderToStaticMarkup(<MiniaturaCerramiento configuracion={guardar(d)} />), 'al-traverse')
    expect([miniatura(conHoja), miniatura(partida)]).toEqual([0, 1])
    const pdf = (d: typeof conHoja) => contar(renderToStaticMarkup(DibujoCerramientoPdf({ configuracion: guardar(d) })), '#cbd5e1')
    expect([pdf(conHoja), pdf(partida)]).toEqual([0, 1])
  })
})
