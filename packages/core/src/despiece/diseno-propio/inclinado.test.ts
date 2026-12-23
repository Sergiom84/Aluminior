import { describe, expect, it } from 'vitest'
import { generarPlantillaDisenoPropio } from './generar-plantilla.ts'
import { geometriaInclinada, redondearAlPar } from './inclinado.ts'
import { TIPO_NODO, type InclinacionMarco, type MedidasDiseno, type NodoDiseno } from './tipos.ts'

const marco = (inclinacion?: InclinacionMarco): NodoDiseno =>
  ({ id: 0, tipo: TIPO_NODO.marco, contenidoEn: -1, tipoMarco: 'NOR', cortes: [1, 1, 1, 1], ...(inclinacion ? { inclinacion } : {}) })
/** Fijo con `huecos` a partes iguales, con sus cristales de izquierda a derecha. */
function fijo(huecos: number, inclinacion: InclinacionMarco): NodoDiseno[] {
  if (huecos === 1) return [marco(inclinacion), { id: 1, tipo: TIPO_NODO.vidrio, contenidoEn: 0 }]
  const n = huecos - 1
  return [
    marco(inclinacion),
    ...Array.from({ length: n }, (_, i): NodoDiseno => ({ id: i + 1, tipo: TIPO_NODO.travesano, contenidoEn: 0, posicion: 'VI', division: 1, orden: i + 1, tipoCota: 0, material: 'M', clase: 'V' })),
    ...Array.from({ length: huecos }, (_, i): NodoDiseno => ({ id: n + 1 + i, tipo: TIPO_NODO.hueco, contenidoEn: 0, division: 1, orden: i + 1 })),
    ...Array.from({ length: huecos }, (_, i): NodoDiseno => ({ id: n + 1 + huecos + i, tipo: TIPO_NODO.vidrio, contenidoEn: n + 1 + i })),
  ]
}
const generar = (nodos: NodoDiseno[], medidas?: MedidasDiseno) => generarPlantillaDisenoPropio({ nodos, medidas })
const filas = (huecos: number, inclinacion: InclinacionMarco, medidas: MedidasDiseno) => {
  const r = generar(fijo(huecos, inclinacion), medidas)
  if (!r.ok) throw new Error(r.motivo)
  return r.filas
}

describe('geometría del lado superior inclinado', () => {
  // Medidas guardadas por Productor: lado, caída, ancho, alto → tapa, travesaños y cristales (largo × ancho).
  it.each([
    ['derecha', 600, 1200, 1000, 1342, [], ['921x1140']],
    ['izquierda', 600, 1200, 1000, 1342, [], ['912x1140']],
    ['derecha', 400, 2400, 600, 2433, [], ['535x2340']],
    ['izquierda', 150, 3275, 490, 3278, [75], ['354x1592', '429x1592']],
    ['derecha', 1600, 2500, 1750, 2968, [533, 1067], ['1646x793', '1119x793', '611x793']],
    ['izquierda', 1450, 2300, 2420, 2719, [967, 483], ['1382x727', '1859x727', '2348x727']],
  ] as const)('baja a la %s %i mm en %i × %i', (baja, caidaMm, anchoMm, altoMm, tapa, travesanos, cristales) => {
    const g = geometriaInclinada({ baja, caidaMm }, { anchoMm, altoMm }, cristales.length)
    expect(g.tapaMm).toBe(tapa)
    expect(g.caidasTravesano).toEqual(travesanos)
    expect(g.cristales.map(c => `${c.largoMm}x${c.anchoMm}`)).toEqual(cristales)
  })

  it('control: el mismo hueco no mide igual si baja hacia el otro lado', () => {
    const lado = (baja: InclinacionMarco['baja']) => geometriaInclinada({ baja, caidaMm: 1600 }, { anchoMm: 2500, altoMm: 1750 }, 3).cristales.map(c => c.largoMm)
    expect([...lado('izquierda')].reverse()).not.toEqual(lado('derecha'))
  })

  it('el medio milímetro va al par', () => {
    expect([1592.5, 1593.5, 1592.4, 1592.6].map(redondearAlPar)).toEqual([1592, 1594, 1592, 1593])
  })
})

describe('plantilla del fijo inclinado', () => {
  it('sale con las filas y el orden de Productor (03V que baja a la izquierda)', () => {
    const f = filas(3, { baja: 'izquierda', caidaMm: 1450 }, { anchoMm: 2300, altoMm: 2420 })
    expect(f.map(x => `${x.componente ?? '-'} ${x.articulo} ${x.funcion ?? '-'} x${x.cantidad} ${x.formulaLargo} ${x.formulaAncho ?? ''}`.trim())).toEqual([
      '12 1 MV x1 970', '12 1 MV x1 2420', '10 3 MH x1 A', '11 2 MD x1 2719', '58 105 infHAesc x2 L', '58R 136 infHAesc x2 L',
      '39 148 infMOmof x1 L A',
      '16 11 TM x1 L-967', '39 148 infMOmof x1 L-483', '39 148 infMOmof x1 L (A)/3',
      '16 11 TM x1 L-483', '39 148 infMOmof x1 L (A)/3', '39 148 infMOmof x1 L (A)/3',
      '1 8 - x1 1382 727', '1 8 - x1 1859 727', '1 8 - x1 2348 727',
      '39 148 infMOmof x3 18', '- 157 - x1 1 0', '- 157 JH x1 1 0', '- 157 JH x1 1 0', '- 157 JH x1 1 0', '- 62 - x1 0 0',
    ])
    expect(f[15]).toMatchObject({ referenciaLargo: 1, referenciaAncho: null, formulaReferenciaAncho: '727', grupoIzquierdo: 'TMP', grupoDerecho: 'MV' })
    expect(f[15]!.caidaCristalMm).toBeCloseTo(445.93, 1)
  })

  it('con cinco huecos la mano de obra sin hueco mide como los últimos travesaños (352565)', () => {
    const f = filas(5, { baja: 'derecha', caidaMm: 600 }, { anchoMm: 5100, altoMm: 1350 })
    expect(f.filter(x => x.disVidrio === '41').map(x => x.formulaLargo)).toEqual(['L-240', 'L-360', 'L-360', 'L-480', 'L-480', 'L', 'L', 'L'])
  })

  it('no inventa plantilla fuera de lo observado', () => {
    const incl: InclinacionMarco = { baja: 'derecha', caidaMm: 600 }, medidas = { anchoMm: 3000, altoMm: 1500 }
    const motivo = (nodos: NodoDiseno[], m: MedidasDiseno | undefined = medidas) => { const r = generar(nodos, m); return r.ok ? null : r.motivo }
    expect(motivo(fijo(4, incl))).toContain('4 huecos')
    expect(motivo(fijo(5, { ...incl, baja: 'izquierda' }))).toContain('5 huecos')
    expect(generar(fijo(1, incl))).toEqual({ ok: false, motivo: 'lado inclinado sin las medidas del elemento' })
    expect(motivo(fijo(1, { ...incl, caidaMm: 1490 }))).toContain('no cabe')
    expect(motivo([marco(incl), { id: 1, tipo: TIPO_NODO.hoja, contenidoEn: 0, tipoHoja: 5 }, { id: 2, tipo: TIPO_NODO.vidrio, contenidoEn: 1 }])).toContain('hojas')
    expect(motivo(fijo(2, incl).map(n => n.tipo === TIPO_NODO.travesano ? { ...n, tipoCota: 2, cota: 500 } : n))).toContain('equidistantes')
    expect(motivo([{ ...marco(incl), tipoMarco: 'PTA' }, { id: 1, tipo: TIPO_NODO.vidrio, contenidoEn: 0 }])).toContain('ventana')
  })
})
