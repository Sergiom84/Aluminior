import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

vi.mock('../../../_lib/articulos-faltantes-action.ts', () => ({ anadirArticuloFaltante: vi.fn() }))
vi.mock('../../../_lib/precios-manuales-action.ts', () => ({ ponerPreciosLinea: vi.fn() }))
const { BannerArticulosFaltantes } = await import('./articulos-faltantes.tsx')

const datos = { familias: [], lineas: [{ lineaId: 'l1', articuloLinea: 'C2', faltantes: [{ codigo: 'QA-JUNTA', clase: 'junta' as const }] }] }
const pintar = (editable: boolean, d = datos) => renderToStaticMarkup(createElement(BannerArticulosFaltantes,
  { presupuestoId: 'p', tarifa: 1, datos: d, editable }))

describe('banner de elementos que faltan', () => {
  it('dice qué falta y ofrece añadirlo', () => {
    expect(pintar(true)).toContain('falta la junta QA-JUNTA en el catálogo')
    expect(pintar(true)).toContain('Añadir elemento')
  })

  it('en un presupuesto cerrado avisa sin ofrecer el alta, y sin faltantes no pinta nada', () => {
    expect(pintar(false)).not.toContain('Añadir elemento')
    expect(pintar(true, { familias: [], lineas: [] })).toBe('')
  })
})
