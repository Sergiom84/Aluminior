import { expect, it } from 'vitest'
import { itemsEscaparate, ordenarPorUso } from './escaparate.ts'

const codigos = (items: readonly { codigo: string }[]) => items.map(i => i.codigo)

it('las más usadas van primero y las demás siguen por código', () => {
  const items = ['C10', 'C2', 'C3', 'C4'].map(codigo => ({ codigo }))
  expect(codigos(ordenarPorUso(items))).toEqual(['C2', 'C3', 'C4', 'C10'])
  expect(codigos(ordenarPorUso(items, { C10: 5, C4: 2, OTRA: 9 }))).toEqual(['C10', 'C4', 'C2', 'C3'])
})

it('el orden por uso no saca ninguna ventana de su familia', () => {
  const porCodigo = codigos(itemsEscaparate('correderas-no-perimetrales'))
  const ultima = porCodigo.at(-1)!
  const porUso = codigos(itemsEscaparate('correderas-no-perimetrales', undefined, { [ultima]: 1, '2O': 50 }))
  expect(porUso[0]).toBe(ultima)
  expect([...porUso].sort()).toEqual([...porCodigo].sort())
})
