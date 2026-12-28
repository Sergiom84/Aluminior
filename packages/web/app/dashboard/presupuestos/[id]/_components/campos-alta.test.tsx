import { createElement, isValidElement, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

vi.mock('../../_lib/preferencias-usuario-action.ts', () => ({
  guardarPrecioColocacionDefecto: vi.fn(),
}))

const { CamposCerramiento } = await import('./campos-alta.tsx')

type Props = { name?: string; children?: ReactNode }

/** `key` de cada control con `name`: si cambia, React lo monta de nuevo con su valor inicial. */
function claves(nodo: ReactNode, salida = new Map<string, string | null>()) {
  if (Array.isArray(nodo)) for (const hijo of nodo) claves(hijo, salida)
  else if (isValidElement<Props>(nodo)) {
    if (nodo.props.name) salida.set(nodo.props.name, nodo.key)
    claves(nodo.props.children, salida)
  }
  return salida
}

/** Se llama dentro de un render porque el componente usa hooks. */
const pintar = (reinicio: number) => {
  let salida = new Map<string, string | null>()
  function Sonda() {
    salida = claves(CamposCerramiento({
      err: {}, series: [], acabados: [], serie: '', setSerie: vi.fn(), vidrio: '', setVidrio: vi.fn(), reinicio,
    }))
    return null
  }
  renderToStaticMarkup(createElement(Sonda))
  return salida
}

describe('alta de cerramiento: datos propios de cada línea', () => {
  it.each(['referencia', 'cantidad', 'horasFabricacion', 'horasColocacion', 'precioUnitarioManual'])(
    '%s no pasa a la línea siguiente', (campo) => {
      const antes = pintar(0).get(campo)
      expect(antes).toBeTruthy()
      expect(pintar(1).get(campo)).not.toBe(antes)
    })
  it('Aca. Acc. pasa a la línea siguiente, como en Productor', () => {
    expect(pintar(1).get('acabadoAccesoriosCodigo')).toBe(pintar(0).get('acabadoAccesoriosCodigo'))
  })
})
