import { describe, expect, it } from 'vitest'
import { generarPlantillaDisenoPropio } from './generar-plantilla.ts'
import { TIPO_NODO, type NodoDiseno } from './tipos.ts'

const marco = (tipoMarco = 'NOR'): NodoDiseno => ({ id: 0, tipo: TIPO_NODO.marco, contenidoEn: -1, tipoMarco, cortes: [1, 1, 1, 1] })
const hoja = (id: number, contenidoEn: number, tipoHoja: number): NodoDiseno =>
  ({ id, tipo: TIPO_NODO.hoja, contenidoEn, tipoHoja, clase: 'V', vierteaguas: true, accesorios: [], cortes: [1, 1, 1, 1] })
const travesano = (id: number, contenidoEn: number, extra: Partial<NodoDiseno> = {}): NodoDiseno =>
  ({ id, tipo: TIPO_NODO.travesano, contenidoEn, posicion: 'HB', division: id, orden: 1, tipoCota: 2, cota: 300, material: 'H', clase: 'V', ...extra })
const parte = (id: number, contenidoEn: number, division: number, orden: number): NodoDiseno =>
  ({ id, tipo: TIPO_NODO.huecoHoja, contenidoEn, division, orden })
const vidrio = (id: number, contenidoEn: number): NodoDiseno => ({ id, tipo: TIPO_NODO.vidrio, contenidoEn, vidrio: null })

const unaHoja = (tipoHoja: number, tipoMarco: string, extra: Partial<NodoDiseno> = {}): NodoDiseno[] => [
  marco(tipoMarco), hoja(1, 0, tipoHoja), travesano(2, 1, extra), parte(3, 1, 2, 1), parte(4, 1, 2, 2), vidrio(5, 3), vidrio(6, 4),
]
const filas = (nodos: NodoDiseno[]) => {
  const r = generarPlantillaDisenoPropio({ nodos })
  if (!r.ok) throw new Error(r.motivo)
  return r.filas
}
const motivo = (nodos: NodoDiseno[]) => {
  const r = generarPlantillaDisenoPropio({ nodos })
  return r.ok ? null : r.motivo
}

describe('travesaño que parte el cristal de una hoja', () => {
  it('en la puerta `1P` a 300 desde abajo da la pieza TH y dos cristales sobre los perfiles de la hoja', () => {
    const f = filas(unaHoja(58, 'PTA'))
    const vertical = f.find(x => x.funcion === 'HV')?.id ?? f.find(x => x.grupo === 'HG')!.id
    const th = f.filter(x => x.componente === '18')
    expect(th).toHaveLength(1)
    expect(th[0]).toMatchObject({ articulo: '17', funcion: 'TH', cantidad: 1, tipoHoja: '58', posicionTrabajo: 'A',
      formulaLargo: 'A', formulaReferenciaLargo: 'REF', grupo: 'THP', grupoIzquierdo: 'HG', grupoDerecho: 'HG' })
    const cristales = f.filter(x => x.componente === '1')
    expect(cristales.map(c => [c.formulaLargo, c.formulaReferenciaLargo, c.grupoSuperior, c.grupoInferior])).toEqual([
      ['L-300', 'REF-300', 'HG', 'THP'], ['300', '300', 'THP', 'HG'],
    ])
    expect(cristales.every(c => c.referenciaLargo === vertical && c.referenciaAncho === th[0]!.referenciaLargo)).toBe(true)
    expect(f.find(x => x.disVidrio === '18')).toMatchObject({ cantidad: 2 })
    expect(f.some(x => x.disVidrio === '41')).toBe(false)
  })

  it('equidistantes en ventana: un travesaño menos que cristales y grupo de hoja HP', () => {
    const f = filas([
      marco(), hoja(1, 0, 6), travesano(2, 1, { tipoCota: 0, cota: 0 }), travesano(3, 1, { tipoCota: 0, cota: 0, division: 2, orden: 2 }),
      parte(4, 1, 2, 1), parte(5, 1, 2, 2), parte(6, 1, 2, 3), vidrio(7, 4), vidrio(8, 5), vidrio(9, 6),
    ])
    expect(f.filter(x => x.componente === '18')).toHaveLength(2)
    expect(f.filter(x => x.componente === '1').map(c => [c.formulaLargo, c.formulaReferenciaLargo, c.grupoSuperior, c.grupoInferior])).toEqual([
      ['(L)/3', '(REF)/3', 'HP', 'THP'], ['(L)/3', '(REF)/3', 'THP', 'THP'], ['(L)/3', '(REF)/3', 'THP', 'HP'],
    ])
  })

  it('sin travesaño la hoja conserva su despiece: solo cambian la pieza y el cristal', () => {
    const entera = filas([marco('PTA'), hoja(1, 0, 58), vidrio(2, 1)])
    const partida = filas(unaHoja(58, 'PTA'))
    const resto = (f: typeof entera) => f.filter(x => !['1', '18'].includes(x.componente ?? '') && x.disVidrio !== '18').map(x => [x.componente, x.articulo, x.formulaLargo, x.formulaAncho])
    expect(resto(partida)).toEqual(resto(entera))
    expect(entera.some(x => x.componente === '18')).toBe(false)
  })

  it.each<[string, NodoDiseno[]]>([
    ['travesaño vertical dentro de una hoja', unaHoja(58, 'PTA', { posicion: 'VI' })],
    ['cota variable dentro de una hoja', unaHoja(58, 'PTA', { tipoCota: 1, simbolo: 'ZO' })],
    ['travesaño que no es de hoja', unaHoja(58, 'PTA', { clase: 'P' })],
    ['hoja con huecos incompletos', unaHoja(58, 'PTA').filter(n => n.id !== 4 && n.id !== 6)],
    ['hueco de hoja sin su hoja', [marco(), parte(1, 0, 1, 1), vidrio(2, 1)]],
  ])('no inventa plantilla: %s', (esperado, nodos) => {
    expect(motivo(nodos)).toBe(esperado)
  })
})
