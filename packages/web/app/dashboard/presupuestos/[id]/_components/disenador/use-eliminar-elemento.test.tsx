import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { DialogoEliminar } from './use-eliminar-elemento.tsx'

const pintar = (compacto: boolean, dependientes = 0) => renderToStaticMarkup(<DialogoEliminar
  modulo={{ id: 'm1', estructuraCodigo: 'C2', anchoMm: 1200, altoMm: 1200,
    ...(compacto ? { compacto: { estructuraCodigo: 'COM009', altoCajonMm: 155 } } : {}) }}
  dependientes={dependientes} onQuitar={vi.fn()} onEliminar={vi.fn()} onCerrar={vi.fn()} />)

describe('eliminar un elemento con complementos', () => {
  it('ofrece quitar solo el compacto antes que la ventana entera', () => {
    const html = pintar(true)
    expect(html).toContain('Quitar solo el compacto COM009')
    expect(html.indexOf('Quitar solo')).toBeLessThan(html.indexOf('Eliminar el elemento completo'))
  })
  it('sin complementos solo pregunta por el elemento y sus dependientes', () => {
    expect(pintar(false)).not.toContain('Quitar solo')
    expect(pintar(false, 2)).toContain('y 2 elementos que dependen de él')
  })
})
