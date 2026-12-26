import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

vi.mock('../../../_lib/consultar-cargo-action.ts', () => ({ consultarCargo: vi.fn(), consultarPrecioSuelto: vi.fn() }))

const { TablaCargos } = await import('./tabla-cargos.tsx')
const { cargoVacio } = await import('./filas-cargos.ts')

const guia = { ...cargoVacio(), articuloCodigo: 'GM653', tipoMetraje: 'ML', acabadoCodigo: 'VS', cantidad: '2', largoMm: '1550', precio: '13.49' }
const pintar = (iniciales = [guia], errores?: string[]) => renderToStaticMarkup(<TablaCargos presupuestoId="p"
  acabados={[{ codigo: 'VS', descripcion: 'L. ESPECIAL' }]} iniciales={iniciales} errores={errores} />)

describe('tabla de cargos adicionales', () => {
  it('muestra metraje y total calculados, con el orden de columnas de Productor', () => {
    const html = pintar()
    expect([...html.matchAll(/<th [^>]*>([^<]*)</g)].map(m => m[1])).toEqual(
      ['Artículo', 'Acabado', 'Cdad.', 'Ancho (mm)', 'Alto (mm)', 'Metraje', 'Precio', 'Respetar PVP', 'Total', ''])
    expect(html).toContain('3,100 m')
    expect(html.replace(/\s/g, ' ')).toContain('41,82 €')
  })
  it('sin tocar la tabla no se envía ningún campo: la línea guardada conserva su importe', () =>
    expect(pintar()).not.toContain('name='))
  it('un cargo sin precio se enseña sin valorar, no a cero', () => {
    const html = pintar([{ ...guia, precio: '' }])
    expect(html).toContain('sin valorar')
    expect(html).not.toContain('0,00')
  })
  it('cada campo lleva su nombre para la ficha de móvil, sin perder ninguno', () => {
    const html = pintar([{ ...guia, descripcion: 'GUIA COMPACTO' }, guia])
    const primera = html.slice(html.indexOf('<tbody>'), html.indexOf('</tr>', html.indexOf('<tbody>')))
    expect([...primera.matchAll(/data-etiqueta="([^"]*)"/g)].map(m => m[1])).toEqual(
      ['Artículo', 'Acabado', 'Cdad.', 'Ancho (mm)', 'Alto (mm)', 'Metraje', 'Precio', 'Respetar PVP', 'Total'])
    expect(primera).toMatch(/<td class="[^"]*">Cargo 1 · GUIA COMPACTO<\/td>/)
    expect(html).toMatch(/>Cargo 2<\/td>/)
  })
  it('enseña el error del servidor', () => expect(pintar([guia], ['Cargo 1. Falta el precio'])).toContain('role="alert"'))
})
