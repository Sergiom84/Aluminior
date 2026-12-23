import type { AperturaVisual } from './diseno.ts'

/**
 * `EstructurasDiseño.TipoHoja` (y `nHoja` en parejas) → apertura dibujada.
 *
 * Evidencia: descripciones de las estructuras que usan cada tipo en el
 * catálogo EMP0016. El sufijo de la apertura es el lado de bisagras, con el
 * mismo convenio que las plantillas verificadas 1OD/1OI (5/6).
 * Un tipo ausente queda sin dibujar: no se inventa su apertura.
 */
const POR_TIPO: Readonly<Record<number, AperturaVisual>> = {
  1: 'abatible-derecha', // 1, 1D: VENTANA ABATIBLE DE 1 HOJA, MANO DERECHA
  2: 'abatible-izquierda', // 1I: MANO IZQUIERDA
  5: 'oscilobatiente-derecha', // 1OD
  6: 'oscilobatiente-izquierda', // 1OI
  // Puertas balconeras oscilobatientes: 1OPD usa el 43 y 1OPI el 44, la misma
  // pareja que 1OD/1OI (5/6). `SeriesAsocV2TiposHoja` las nombra t1HOIP/t1HODP,
  // con la inversión de nombre que ya tienen 1/2 (t1HAI/t1HAD) y 5/6.
  43: 'oscilobatiente-derecha', // 1OPD, 1OP
  44: 'oscilobatiente-izquierda', // 1OPI, 1OP+VS, 1OP2FLFS
  // Hipótesis: ninguna estructura del 58 declara mano (1P, 1PE, 1PFS). Su nombre
  // t1HAPD seguiría a t1HAD (2, izquierda); se mantiene la derecha hasta contrastarlo.
  58: 'abatible-derecha',
}

/** Parejas de dos hojas: índice 1 izquierda, 2 derecha. */
const POR_PAREJA: Readonly<Record<number, readonly [AperturaVisual, AperturaVisual]>> = {
  7: ['abatible-izquierda', 'abatible-derecha'], // 2: VENTANA ABATIBLE DE DOS HOJAS
  8: ['abatible-izquierda', 'oscilobatiente-derecha'], // 2O: UNA OSCILOBATIENTE (derecha)
  9: ['oscilobatiente-izquierda', 'abatible-derecha'], // Pareja con oscilobatiente a la izquierda (DS4)
  15: ['abatible-izquierda', 'abatible-derecha'], // 2P: PUERTA BALCONERA DE DOS HOJAS
  26: ['abatible-izquierda', 'oscilobatiente-derecha'], // 2OP: PUERTA ... UNA OSCILOBATIENTE
}

/**
 * Correderas: C2/PC2 (10), C3 (13), C4/PC4 (14), C2P (16), C3P (17), C4P (18),
 * C6 (19), C6P (20), monocarriles PCM1D/PCM1I/PCM2 (70/71/72), C312/C321 (79/80).
 */
const CORREDERAS: ReadonlySet<number> = new Set([10, 13, 14, 16, 17, 18, 19, 20, 70, 71, 72, 79, 80])

export function aperturaTipoHoja(tipoHoja: number, numeroHoja: number): AperturaVisual | null {
  if (CORREDERAS.has(tipoHoja)) return 'corredera'
  const pareja = POR_PAREJA[tipoHoja]
  if (pareja) return numeroHoja === 1 || numeroHoja === 2 ? pareja[numeroHoja - 1] : null
  return POR_TIPO[tipoHoja] ?? null
}

/** Tipos que se siembran solo con la apertura dibujada; los demás conservan su código. */
const TIPOS_POR_APERTURA: ReadonlySet<number> = new Set([1, 2, 5, 6, 8, 9])
export const tipoHojaConservado = (tipoHoja: number): number | undefined =>
  TIPOS_POR_APERTURA.has(tipoHoja) || CORREDERAS.has(tipoHoja) ? undefined : tipoHoja

/** Marcos dibujados como perímetro normal; la diferencia es de fabricación. */
export const MARCOS_DIBUJABLES: ReadonlySet<string> = new Set(['NOR', 'PTA', '3C', 'VEN', 'SOL'])
