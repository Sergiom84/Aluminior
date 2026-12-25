import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { EditorUnion } from './editor-union.tsx'

const pintar = (conTipo: boolean, tipo?: 'INTERIOR') => renderToStaticMarkup(<EditorUnion
  union={{ id: 'u1', codigo: 'GMU041', longitudMm: 1200, grosorMm: 60, ...(tipo ? { tipo } : {}) }} indice={1}
  pendiente={false} conTipo={conTipo} onChange={() => {}} onActualizar={() => {}} onDescartar={() => {}} />)

it('el tipo de unión solo sale donde se puede elegir', () => {
  expect(pintar(false)).not.toContain('Tipo de unión')
  expect(pintar(true)).toContain('Tipo de unión')
})

it('sin tipo guardado es exterior; el guardado se conserva', () => {
  expect(pintar(true)).toMatch(/<option value="" selected="">Exterior/)
  expect(pintar(true, 'INTERIOR')).toMatch(/<option value="INTERIOR" selected="">Interior/)
})
