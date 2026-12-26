import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { DespieceLinea, type PiezaDetalle } from './despiece-linea.tsx'

const pieza = (cambios: Partial<PiezaDetalle>): PiezaDetalle => ({ id: 'p', articuloCodigo: 'GM443', acabadoCodigo: 'L',
  origenTipo: 'MODULO', origenId: 'modulo-1', origenOrdinal: 0, cantidad: '1.000', largoCorteMm: '1200.00', anchoCorteMm: null,
  funcion: 'MV', costeUnitario: '4.0000', costeTotal: '4.8000', ...cambios })
const vista = (despiece: PiezaDetalle[]) => renderToStaticMarkup(<DespieceLinea despiece={despiece} resultado={null} porComposicion />)

it('sin cargos no cambian las columnas', () => {
  const html = vista([pieza({})])
  expect(html).toContain('Despiece: 1 piezas')
  expect(html).not.toContain('Acabado')
  expect(html).not.toContain('Importe')
})

it('un cargo se distingue, enseña acabado e importe y no cuenta como pieza sin coste', () => {
  const html = vista([pieza({}), pieza({ id: 'c', articuloCodigo: 'GM653', origenOrdinal: 1, funcion: 'CARGO',
    cantidad: '2.000', costeUnitario: null, costeTotal: null })])
  expect(html).toContain('1 piezas y 1 cargo')
  expect(html).toContain('Cargo Adic.')
  expect(html).toContain('Acabado')
  expect(html).toContain('Importe')
  expect(html).not.toContain('sin coste')
})
