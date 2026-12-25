import { expect, it } from 'vitest'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ComplementosElemento } from './complementos-elemento.tsx'

const pintar = (compacto: object, tuboLateral = false) => renderToStaticMarkup(createElement(ComplementosElemento, {
  modulo: { id: 'm1', estructuraCodigo: '2O', anchoMm: 1200, altoMm: 1200,
    compacto: { estructuraCodigo: 'COM009', altoCajonMm: 185, descontarHueco: true, ...compacto } },
  borrador: {}, altoColumnaMm: 2400, tuboLateral, catalogo: { compactos: [{ codigo: 'COM009', descripcion: 'CAJON' }], tapajuntas: [] },
  onChange: () => undefined, onAplicar: () => undefined, onQuitar: () => undefined,
})).match(/<input[^>]*Altura total[^>]*>/)![0]

it('la altura total propone la de la columna y muestra la escrita a mano', () => {
  expect(pintar({})).toContain('placeholder="2400"')
  expect(pintar({}, true)).toContain('placeholder="2215"')
  expect(pintar({})).toContain('value=""')
  expect(pintar({ alturaTotalMm: 2215 })).toContain('value="2215"')
})
