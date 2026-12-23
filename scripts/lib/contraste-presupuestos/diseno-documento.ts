/**
 * Nodo de `EstructurasDiseño` (CSV del catálogo o volcado TSV del documento)
 * como nodo del diseño propio de `@aluminior/core/despiece`.
 */
import type { MedidasDiseno, NodoDiseno, PosicionTravesano } from '@aluminior/core/despiece'

type Fila = Record<string, string | undefined>
const txt = (v: string | undefined) => v?.trim() ? v.trim() : null
/** Admite el decimal con coma del export y con punto del volcado. */
const num = (v: string | undefined) => { const n = Number((txt(v) ?? '0').replace(',', '.')); return Number.isFinite(n) ? n : 0 }
const POSICIONES = new Set(['HA', 'HB', 'VI', 'VD'])

export function nodoDisenoDeProductor(f: Fila): NodoDiseno {
  const tipo = num(f.Tipo), posicion = txt(f.TipoTrav)
  return {
    id: num(f.Id), tipo, contenidoEn: num(f.ContenidoEn),
    tipoMarco: txt(f.TipoMarco), cortes: [f.TipoCorte1, f.TipoCorte2, f.TipoCorte3, f.TipoCorte4].map(num), curva: num(f.TipoCurva),
    posicion: posicion && POSICIONES.has(posicion) ? posicion as PosicionTravesano : null,
    division: num(f.idTrav), orden: tipo === 6 ? num(f.nTrav) : num(f.posHueco),
    tipoCota: num(f.TipoCota), cota: num(f.Cota), simbolo: txt(f.Simbolo), invisible: f.bInvisible === 'True', material: txt(f.travMH), clase: tipo === 3 ? txt(f.moVP) : txt(f.TravVP),
    tipoHoja: num(f.TipoHoja), vierteaguas: f.bVAG === 'True', accesorios: (txt(f.lstAccDis) ?? '').split(';').filter(Boolean),
    aperturaExterior: f.bApertExt === 'True', hojaInferior: num(f.CompHojaInf) !== 0,
    vidrio: txt(f.Vidrio), articulo: txt(f.barrArtic), horizontales: num(f.barrHoriz), verticales: num(f.barrVert),
  }
}

/**
 * Diseño con un solo lado superior inclinado en todo el ancho, con las medidas del
 * elemento; `null` si la curva es otra. El árbol no guarda el ancho ni el alto: el
 * ancho es `Ld`/`Li` salvo que quede un tramo recto arriba (pieza `SUP`), y el alto,
 * el del montante más largo.
 */
export function disenoInclinadoDeProductor(arbol: readonly Fila[], filas: readonly Fila[]): { nodos: NodoDiseno[]; medidas: MedidasDiseno } | null {
  const raiz = arbol.find(n => num(n.Tipo) === 1)
  if (!raiz || num(raiz.TipoCurva) !== 8 || filas.some(f => txt(f.Funcion) === 'MH' && txt(f.DisPosPerf) === 'SUP')) return null
  const derecha = num(raiz.Hd), izquierda = num(raiz.Hi)
  if ((derecha > 0) === (izquierda > 0)) return null
  const altoMm = Math.max(...filas.filter(f => txt(f.Funcion) === 'MV').map(f => num(f.LargoCorteCurva)))
  return {
    nodos: arbol.map(f => ({ ...nodoDisenoDeProductor(f), curva: 0,
      ...(f === raiz ? { inclinacion: { baja: derecha > 0 ? 'derecha' as const : 'izquierda' as const, caidaMm: derecha || izquierda } } : {}) })),
    medidas: { anchoMm: num(derecha > 0 ? raiz.Ld : raiz.Li), altoMm },
  }
}
