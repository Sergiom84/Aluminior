import { describe, expect, it } from 'vitest'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import type { CompactoModulo, ModuloCerramiento } from '@aluminior/core/estructuras'
import { ComplementosElemento } from './complementos-elemento.tsx'

const modulo: ModuloCerramiento = { id: 'm1', estructuraCodigo: '2O', anchoMm: 1200, altoMm: 1700 }
const catalogo = {
  compactos: [{ codigo: 'COM001', descripcion: 'CAJON DE PVC' }],
  tapajuntas: [],
  guias: [{ codigo: 'GMG010', descripcion: 'GUIA COMPACTO DE 110 MM' },
    { codigo: 'PSG001', descripcion: 'GUIA PARA RECOGEDOR 90mm', sinPrecio: true }],
}

describe('complementos del elemento', () => {
  it('muestra guías y la opción de guía central al elegir compacto', () => {
    const html = renderToStaticMarkup(createElement(ComplementosElemento, {
      modulo: { ...modulo, compacto: { estructuraCodigo: 'COM001', altoCajonMm: 185, descontarHueco: true } },
      borrador: {},
      catalogo,
      onChange: () => undefined, onAplicar: () => undefined, onQuitar: () => undefined,
    }))
    expect(html).toContain('Guía izquierda')
    expect(html).toContain('Guía derecha')
    expect(html).toContain('Guía Central')
    expect(html).toContain('>No<')
    expect(html).toContain('PSG001 · GUIA PARA RECOGEDOR 90mm (sin precio)')
    expect(html).toContain('GMG010 · GUIA COMPACTO DE 110 MM<')
    expect(html).toContain('185')
  })

  it('muestra el cajón que pide el alto en pantalla y deja el elegido a mano', () => {
    const cajon = (compacto: CompactoModulo, altoMm: number) => renderToStaticMarkup(createElement(ComplementosElemento, {
      modulo: { ...modulo, altoMm: 1200 }, borrador: { compacto }, altoMm, altoColumnaMm: altoMm, catalogo,
      onChange: () => undefined, onAplicar: () => undefined, onQuitar: () => undefined,
    })).match(/aria-label="Cajón \(mm\)".*?<option value="(\d+)" selected=""/)?.[1]
    const propuesto = { estructuraCodigo: 'COM001', altoCajonMm: 155 }
    expect(cajon(propuesto, 1735)).toBe('185')
    expect(cajon({ ...propuesto, cajonManual: true }, 1735)).toBe('155')
  })

  it('ofrece la mosquitera del catálogo y marca la guardada', () => {
    const pintar = (m: ModuloCerramiento) => renderToStaticMarkup(createElement(ComplementosElemento, {
      modulo: m, borrador: {}, onChange: () => undefined, onAplicar: () => undefined, onQuitar: () => undefined,
      catalogo: { ...catalogo, mosquiteras: [{ codigo: 'PSM001', descripcion: '(PS) MOSQUITERA ENROLLABLE' }] },
    }))
    expect(pintar(modulo)).toContain('<option value="PSM001">PSM001 · (PS) MOSQUITERA ENROLLABLE</option>')
    expect(pintar({ ...modulo, mosquitera: { estructuraCodigo: 'PSM001' } })).toContain('<option value="PSM001" selected="">')
  })

  it('conserva la guía antigua guardada con el código del perfil', () => {
    const html = renderToStaticMarkup(createElement(ComplementosElemento, {
      modulo: { ...modulo, compacto: { estructuraCodigo: 'COM001', altoCajonMm: 155, guiaIzquierda: 'PSG100' } },
      borrador: {},
      catalogo,
      onChange: () => undefined, onAplicar: () => undefined, onQuitar: () => undefined,
    }))
    expect(html).toContain('<option value="PSG100" selected="">PSG100</option>')
  })

  it('lo elegido lleva Aplicar en su fila y lo montado se puede quitar sin tocar la ventana', () => {
    const pintar = (borrador: object, m = modulo) => renderToStaticMarkup(createElement(ComplementosElemento, {
      modulo: m, borrador, catalogo, onChange: () => undefined, onAplicar: () => undefined, onQuitar: () => undefined,
    }))
    const compacto = { estructuraCodigo: 'COM001', altoCajonMm: 185 }
    expect(pintar({ compacto })).toMatch(/<\/select><\/label><button[^>]*aria-label="Aplicar compacto">Aplicar</)
    expect(pintar({}, { ...modulo, compacto })).toContain('>Quitar compacto<')
    expect(pintar({}, { ...modulo, compacto })).not.toContain('>Aplicar<')
    expect(pintar({})).not.toMatch(/Aplicar|Quitar/)
  })
})
