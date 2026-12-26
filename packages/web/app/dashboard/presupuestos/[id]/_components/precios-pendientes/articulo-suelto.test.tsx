import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

vi.mock('../../../_lib/precios-manuales-action.ts', () => ({ ponerPreciosLinea: vi.fn() }))
const { DialogoPrecios, medir } = await import('./dialogo-precios.tsx')
const { mensajesRespuesta } = await import('../use-avisos-cerramiento.tsx')
const { firmaPendiente, textoPendiente } = await import('./precios-pendientes.tsx')

const pieza = { articulo: 'PSM001', descripcion: 'MOSQUITERA', acabado: 'I', filas: [] }
const obra = { ...pieza, unidadCatalogo: 'UD', unidades: ['UD' as const], detalle: 'PVP manual de la línea', medida: { metrajes: [1], cantidad: 2 } }
const tarifa = { ...pieza, unidadCatalogo: 'M2', unidades: ['M2' as const], medida: { metrajes: [1.93], cantidad: 2 } }
const linea = { lineaId: 'l1', articuloLinea: 'PSM001', aCero: false, piezas: [tarifa],
  suelto: { motivo: 'sin precio en I', obra: [obra], pvpManual: true } }
const pintar = (l: typeof linea) => renderToStaticMarkup(createElement(DialogoPrecios, {
  presupuestoId: 'p', tarifa: 1, linea: l, onCerrar: () => {} }))

describe('aviso de un artículo suelto', () => {
  it('ofrece la tarifa en la unidad del artículo si solo falta el precio', () => {
    const html = pintar(linea)
    expect(html).toContain('Precio pendiente · PSM001')
    expect(html).toContain('En la tarifa 1')
    expect(html).toContain('€/m²')
    expect(html).toContain('3,86 m²')
  })

  it('sin regla no ofrece la tarifa y pide el PVP manual', () => {
    const html = pintar({ ...linea, piezas: [], suelto: { ...linea.suelto, motivo: 'sin regla de cálculo por m²' } })
    expect(html).toContain('Línea sin valorar · PSM001')
    expect(html).not.toContain('En la tarifa')
    expect(html).toContain('PVP manual de la línea')
    expect(html).toContain('€/unidad')
  })

  it('redondea por unidad antes de multiplicar por la cantidad de la línea', () => {
    expect(medir(tarifa, 'M2', 75.36)).toEqual({ metraje: 3.86, importe: 290.88 })
    expect(medir({ ...tarifa, medida: { metrajes: [3.1, 1], cantidad: 1 } }, 'ML', 12.48)!.importe).toBe(51.17)
  })

  it('el aviso central no se suma al diálogo de precio', () => {
    const estado = { ok: true as const, mensaje: 'Importe incompleto: sin precio.', incompleta: true }
    expect(mensajesRespuesta(estado)).toHaveLength(1)
    expect(mensajesRespuesta({ ...estado, pidePrecio: true })).toEqual([])
  })

  it('el texto y la firma siguen al motivo', () => {
    expect(textoPendiente(linea)).toBe('sin precio en I')
    expect(firmaPendiente(linea)).not.toBe(firmaPendiente({ ...linea, suelto: { ...linea.suelto, motivo: 'faltan medidas' } }))
  })
})
