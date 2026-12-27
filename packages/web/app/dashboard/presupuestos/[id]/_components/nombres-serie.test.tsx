import { describe, expect, it } from 'vitest'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MaterialesElemento } from './disenador/materiales-elemento.tsx'
import { NombresSerie } from './nombres-serie.tsx'

const desplegable = (nombres: Record<string, string>) => renderToStaticMarkup(createElement(NombresSerie, { nombres },
  createElement(MaterialesElemento, {
    modulo: { id: 'm1', estructuraCodigo: '2O', anchoMm: 1200, altoMm: 1200 },
    borrador: {}, generales: { serieCodigo: 'GMA350', vidrioCodigo: null }, series: ['CRHP', 'GMA350'],
    onChange: () => undefined,
  })))

describe('nombre de serie en los desplegables', () => {
  it('acompaña al código, también en la general', () => {
    const html = desplegable({ GMA350: 'S-350 EUR' })

    expect(html).toContain('>GMA350 · S-350 EUR</option>')
    expect(html).toContain('General · GMA350 · S-350 EUR')
    expect(html).toContain('value="GMA350"')
  })

  it('deja solo el código si la serie no tiene nombre', () => {
    expect(desplegable({})).toContain('>CRHP</option>')
  })
})
