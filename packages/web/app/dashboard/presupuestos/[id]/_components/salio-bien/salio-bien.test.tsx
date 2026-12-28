import { describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { accionDeTecla, clicEnOtraPestana } from './teclado-salio-bien.ts'
import { ContenidoSalioBien } from './contenido-salio-bien.tsx'

const pintar = (fase: 'pregunta' | 'detalle', problema = '', error: string | null = null) =>
  renderToStaticMarkup(<ContenidoSalioBien fase={fase} problema={problema} solucion="" error={error}
    guardando={false} onSi={vi.fn()} onNo={vi.fn()} onProblema={vi.fn()} onSolucion={vi.fn()} onGuardar={vi.fn()} />)

const tecla = (parcial: Partial<Parameters<typeof accionDeTecla>[1]> = {}) =>
  ({ key: 'Enter', shiftKey: false, ctrlKey: false, altKey: false, metaKey: false, ...parcial })

describe('pregunta Ha salido bien', () => {
  it('ofrece Sí y No, con el foco en Sí', () => {
    const html = pintar('pregunta')
    expect(html).toMatch(/<button[^>]*data-foco-inicial[^>]*>Sí<\/button>/)
    expect(html).toContain('>No</button>')
    expect(html).not.toContain('<textarea')
  })

  it('tras No pide qué ha salido mal y cómo sería lo correcto', () => {
    const html = pintar('detalle')
    expect(html).toContain('Qué ha salido mal')
    expect(html).toContain('Cómo sería lo correcto')
    expect(html.match(/<textarea/g)).toHaveLength(2)
  })

  it('no deja guardar sin decir qué ha salido mal', () => {
    expect(pintar('detalle', '   ')).toMatch(/<button[^>]*disabled[^>]*>Guardar<\/button>/)
    expect(pintar('detalle', 'La línea 2')).not.toContain('disabled')
  })

  it('un fallo al guardar se anuncia', () => {
    expect(pintar('detalle', 'x', 'No se pudo guardar')).toMatch(/role="alert"[^>]*>No se pudo guardar/)
  })

  it('Enter pasa al segundo campo y allí guarda; Mayús+Enter salta de línea', () => {
    expect(accionDeTecla('problema', tecla())).toBe('siguiente')
    expect(accionDeTecla('solucion', tecla())).toBe('guardar')
    expect(accionDeTecla('solucion', tecla({ shiftKey: true }))).toBeNull()
    expect(accionDeTecla('solucion', tecla({ key: 'a' }))).toBeNull()
  })

  it('Ctrl+clic y el botón central abren otra pestaña sin preguntar', () => {
    const clic = { button: 0, ctrlKey: false, metaKey: false, shiftKey: false, altKey: false }
    expect(clicEnOtraPestana(clic)).toBe(false)
    expect(clicEnOtraPestana({ ...clic, ctrlKey: true })).toBe(true)
    expect(clicEnOtraPestana({ ...clic, button: 1 })).toBe(true)
  })
})
