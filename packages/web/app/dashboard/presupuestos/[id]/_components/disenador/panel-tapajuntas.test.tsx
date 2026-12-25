import { describe, expect, it } from 'vitest'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import type { ConfiguracionCerramiento } from '@aluminior/core/estructuras'
import { PanelTapajuntas } from './panel-tapajuntas.tsx'

const configuracion: ConfiguracionCerramiento = {
  version: 3, uniones: [{ id: 'union-1', codigo: 'U', grosorMm: 1, longitudMm: 2065 }], repartoUniones: 'PIEZAS',
  modulos: [
    { id: 'modulo-1', estructuraCodigo: '1P', anchoMm: 765, altoMm: 2065 },
    { id: 'modulo-2', estructuraCodigo: '0', anchoMm: 595, altoMm: 1075,
      anclaje: { moduloId: 'modulo-1', lado: 'derecha', unionId: 'union-1' } },
  ],
}
const modelos = [{ codigo: 'GMT002', descripcion: 'SOLAPA 30 MM' }]
const pintar = (c: ConfiguracionCerramiento) => renderToStaticMarkup(createElement(PanelTapajuntas,
  { configuracion: c, modelos, onCambiar: () => undefined }))

describe('pestaña Tapajuntas del cerramiento', () => {
  it('muestra las medidas exteriores del conjunto y no los lados hasta elegir modelo', () => {
    const html = pintar(configuracion)
    expect(html).toContain('1360 x 2065')
    expect(html).toContain('GMT002 · SOLAPA 30 MM')
    expect(html).not.toContain('Tapajuntas lado')
  })

  it('con modelo puesto ofrece los cuatro lados y respeta el desmarcado', () => {
    const html = pintar({ ...configuracion,
      tapajuntas: { estructuraCodigo: 'GMT002', opciones: ['G1O0', 'G2O1', 'G3O0', 'G4O0'] } })
    expect(html.match(/aria-label="Tapajuntas lado [a-z]+"/g)).toHaveLength(4)
    expect(html).toContain('aria-label="Tapajuntas lado superior" checked=""')
    expect(html).not.toContain('aria-label="Tapajuntas lado inferior" checked=""')
  })
})
