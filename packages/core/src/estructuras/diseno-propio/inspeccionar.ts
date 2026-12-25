/**
 * Inspección sin I/O de un diseño propio para el editor `Diseño V3`:
 * conecta cada división real y cada hueco editable con su ID visual del SVG y
 * sus medidas físicas resueltas.
 */
import {
  resolverRegiones, TIPO_COTA, TIPO_NODO, type PosicionTravesano,
} from '../../despiece/diseno-propio/index.ts'
import type { BarrotilloVisual, RectVisual } from '../diseno.ts'
import { altosParticionHoja } from '../diseno/particion-hoja.ts'
import { resolverGeometriaComposicion, type GeometriaComposicion } from '../geometria-composicion.ts'
import { composicionVisualDisenoPropio, type DisenoPropioModulo } from './composicion-visual.ts'

/** Hojas de ventana (1, 2, 5, 6) y de puerta (43, 44, 58). */
export type TipoHojaSuelta = 1 | 2 | 5 | 6 | 43 | 44 | 58
/** Parejas de ventana (7, 8, 9) y de puerta (26). */
export type TipoHojaPareja = 7 | 8 | 9 | 26
const esSuelta = (tipo: number | undefined): tipo is TipoHojaSuelta => [1, 2, 5, 6, 43, 44, 58].includes(tipo ?? 0)
const esPareja = (tipo: number | undefined): tipo is TipoHojaPareja => [7, 8, 9, 26].includes(tipo ?? 0)

export type ModoHuecoEditable =
  | { readonly modo: 'fijo' }
  | { readonly modo: 'hoja'; readonly tipoHoja: TipoHojaSuelta; readonly vierteaguas: boolean; readonly manilla: boolean }
  | { readonly modo: 'pareja'; readonly tipoHoja: TipoHojaPareja; readonly indiceHoja: 1 | 2 }

export interface DivisionEditableDiseno {
  readonly divisionId: number
  readonly elementoVisualId: string
  readonly contenidaEn: number
  readonly posicion: PosicionTravesano
  readonly tipoCota: 0 | 1 | 2
  readonly huecos: number
  readonly cotaMm: number
  readonly simbolo: string | null
  readonly anchoContenedorMm: number | null
  readonly altoContenedorMm: number | null
  /** Parte el cristal de una hoja: solo admite posiciones horizontales. */
  readonly enHoja?: true
}

export interface HuecoEditableDiseno {
  readonly regionId: number
  readonly regionSuperficieId: number
  /** Hoja del hueco, si la lleva: es lo que parte un travesaño nuevo. */
  readonly hojaId?: number
  /** Cristal de una hoja que ya tiene travesaños. */
  readonly enHojaPartida?: true
  readonly elementoVisualId: string
  readonly indice: number
  readonly rectMm: RectVisual | null
  readonly contenido: ModoHuecoEditable
  readonly vidrioPropio: string | null
  readonly barrotillo: BarrotilloVisual | null
}

export interface InspeccionDisenoPropio {
  readonly valido: boolean
  /** Marco de puerta (`PTA`): sus huecos admiten también hojas de puerta. */
  readonly puerta?: boolean
  readonly divisiones: readonly DivisionEditableDiseno[]
  readonly huecos: readonly HuecoEditableDiseno[]
}

function indexarRectsVisuales(geo: GeometriaComposicion, mapa: Map<string, RectVisual>) {
  mapa.set(geo.nodo.id, geo.rect)
  const particion = geo.nodo.tipo === 'hueco' ? geo.nodo.particion : undefined
  if (particion) {
    mapa.set(particion.id, geo.rect)
    let y = geo.rect.y
    for (const [i, alto] of (altosParticionHoja(particion, geo.rect.alto) ?? []).entries()) {
      mapa.set(particion.cristales[i]!.id, { ...geo.rect, y, alto })
      y += alto
    }
  }
  for (const h of geo.hijos) indexarRectsVisuales(h, mapa)
}
export function inspeccionarDisenoPropio(
  diseno: DisenoPropioModulo,
  anchoMm: number,
  altoMm: number,
  cotasModulo?: Readonly<Record<string, number>> | null,
): InspeccionDisenoPropio {
  const { nodos } = diseno
  const raiz = nodos.find(n => n.tipo === TIPO_NODO.marco)
  if (!raiz) return { valido: false, divisiones: [], huecos: [] }

  const composicion = composicionVisualDisenoPropio(diseno, cotasModulo)
  const geometria = composicion ? resolverGeometriaComposicion(composicion, anchoMm, altoMm) : null
  const rectsPorIdVisual = new Map<string, RectVisual>()
  if (geometria?.valido) indexarRectsVisuales(geometria.geometria, rectsPorIdVisual)

  let regionesInfo
  try {
    regionesInfo = resolverRegiones(nodos, raiz)
  } catch {
    return { valido: false, divisiones: [], huecos: [] }
  }

  const divisiones: DivisionEditableDiseno[] = []
  const parejasPorHueco = new Map<number, { contenidaEn: number; indice: 1 | 2 }>()

  for (const d of regionesInfo.divisiones.values()) {
    const primero = d.travesanos[0]!
    if (d.invisible) {
      d.huecos.forEach((h, idx) => parejasPorHueco.set(h.id, { contenidaEn: d.contenidaEn, indice: (idx + 1) as 1 | 2 }))
      continue
    }
    const idVisual = `division-${primero.id}`
    const rectContenedor = rectsPorIdVisual.get(idVisual) ?? null
    const tipoCota = (primero.tipoCota ?? TIPO_COTA.equidistante) as 0 | 1 | 2
    const simbolo = primero.simbolo?.trim() || null
    const cotaLinea = tipoCota === TIPO_COTA.variable && simbolo ? cotasModulo?.[simbolo] : undefined
    divisiones.push({
      divisionId: primero.division ?? primero.id,
      elementoVisualId: `${idVisual}-1`,
      contenidaEn: d.contenidaEn,
      posicion: (primero.posicion ?? 'HB') as PosicionTravesano,
      tipoCota,
      huecos: d.huecos.length,
      cotaMm: typeof cotaLinea === 'number' && Number.isFinite(cotaLinea) ? cotaLinea : (primero.cota ?? 0),
      simbolo,
      anchoContenedorMm: rectContenedor?.ancho ?? null,
      altoContenedorMm: rectContenedor?.alto ?? null,
    })
  }

  for (const hoja of nodos.filter(n => n.tipo === TIPO_NODO.hoja)) {
    const travesanos = nodos.filter(n => n.tipo === TIPO_NODO.travesano && n.contenidoEn === hoja.id)
    const primero = travesanos.sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0))[0]
    if (!primero) continue
    const rectHoja = rectsPorIdVisual.get(`division-${primero.id}`) ?? null
    divisiones.push({
      divisionId: primero.division ?? primero.id, elementoVisualId: `division-${primero.id}-1`, contenidaEn: hoja.id,
      posicion: (primero.posicion ?? 'HB') as PosicionTravesano, tipoCota: (primero.tipoCota ?? TIPO_COTA.equidistante) as 0 | 1 | 2,
      huecos: travesanos.length + 1, cotaMm: primero.cota ?? 0, simbolo: null,
      anchoContenedorMm: rectHoja?.ancho ?? null, altoContenedorMm: rectHoja?.alto ?? null, enHoja: true,
    })
  }

  const regionesFinales: number[] = []
  const recolectarFinales = (regId: number) => {
    const div = [...regionesInfo.divisiones.values()].find(d => d.contenidaEn === regId)
    if (!div) { regionesFinales.push(regId); return }
    for (const h of div.huecos) recolectarFinales(h.id)
  }
  recolectarFinales(raiz.id)

  const superficies = regionesFinales.flatMap(regId => {
    const hoja = nodos.find(n => n.tipo === TIPO_NODO.hoja && n.contenidoEn === regId)
    const partes = hoja ? nodos.filter(n => n.tipo === TIPO_NODO.huecoHoja && n.contenidoEn === hoja.id)
      .sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0)) : []
    return partes.length ? partes.map(p => ({ regId, hoja, parteId: p.id as number | null })) : [{ regId, hoja, parteId: null }]
  })
  const huecos: HuecoEditableDiseno[] = superficies.map(({ regId, hoja, parteId }, idx) => {
    const vidrio = nodos.find(n => n.tipo === TIPO_NODO.vidrio && n.contenidoEn === (parteId ?? hoja?.id ?? regId))
    const barrotillos = vidrio ? nodos.filter(n => n.tipo === TIPO_NODO.barrotillo && n.contenidoEn === vidrio.id) : []
    const hBarr = barrotillos.reduce((s, b) => s + (b.horizontales ?? 0), 0)
    const vBarr = barrotillos.reduce((s, b) => s + (b.verticales ?? 0), 0)
    const elementoVisualId = hoja && parteId === null ? `nodo-${hoja.id}` : `nodo-${vidrio?.id ?? regId}`
    const infoPareja = parejasPorHueco.get(regId)

    let contenido: ModoHuecoEditable = { modo: 'fijo' }
    if (hoja && infoPareja && esPareja(hoja.tipoHoja)) {
      contenido = { modo: 'pareja', tipoHoja: hoja.tipoHoja, indiceHoja: infoPareja.indice }
    } else if (hoja && esSuelta(hoja.tipoHoja)) {
      contenido = {
        modo: 'hoja',
        tipoHoja: hoja.tipoHoja,
        vierteaguas: hoja.vierteaguas ?? true,
        manilla: hoja.accesorios !== undefined ? hoja.accesorios.length > 0 : true,
      }
    }

    return {
      regionId: infoPareja ? infoPareja.contenidaEn : regId,
      regionSuperficieId: parteId ?? regId,
      ...(hoja ? { hojaId: hoja.id } : {}),
      ...(parteId !== null ? { enHojaPartida: true as const } : {}),
      elementoVisualId,
      indice: idx + 1,
      rectMm: rectsPorIdVisual.get(elementoVisualId) ?? null,
      contenido,
      vidrioPropio: vidrio?.vidrio?.trim() || null,
      barrotillo: hBarr > 0 || vBarr > 0 ? { horizontales: hBarr, verticales: vBarr } : null,
    }
  })

  return { valido: Boolean(geometria?.valido), puerta: raiz.tipoMarco === 'PTA', divisiones, huecos }
}

