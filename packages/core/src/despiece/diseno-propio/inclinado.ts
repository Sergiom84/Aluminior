/**
 * Fijo con lado superior inclinado (`TipoCurva` 8, `Curvas y Formas` de Productor):
 * marco con un montante corto y otro largo, tapa a lo largo de la pendiente,
 * travesaños verticales equidistantes y un cristal inclinado por hueco.
 *
 * Regla medida sobre los diseños de catálogo `0IND`/`0INI` y los documentos de
 * 2017-2026 con todo el ancho inclinado (docs/paridad/EVIDENCIA-LADO-INCLINADO-2026-12-23.md).
 * Productor guarda las medidas ya resueltas en milímetros, por eso la plantilla
 * necesita el ancho y el alto. Solo se admiten los números de huecos observados
 * en cada sentido: el ajuste de los cristales cambia con ellos y no se extrapola.
 */
import type { FilaPlantillaCatalogo } from '../linea-catalogo/tipos.ts'
import { ARTICULO, ARTICULO_ESCUADRA, MODULO_MO, REFERENCIA, SIN_APOYO, crearEmisor } from './emisor.ts'
import { DisenoNoSoportado, esMarcoPuerta, esTravesanoPuerta, type Division } from './regiones.ts'
import { TIPO_COTA, TIPO_NODO, type InclinacionMarco, type MedidasDiseno, type NodoDiseno } from './tipos.ts'

/** Ancho que quita cada perfil al hueco del cristal; el mismo en las dos series observadas. */
const PERFIL = 30
/** Huecos observados en Productor por sentido de la caída. */
const HUECOS_DEMOSTRADOS: Readonly<Record<InclinacionMarco['baja'], readonly number[]>> = {
  derecha: [1, 2, 3, 5], izquierda: [1, 2, 3],
}

/** Artículo genérico de forma inclinada: uno por el marco y uno por cristal. */
export const ARTICULO_FORMA_INCLINADA = '157'

/** Redondeo al milímetro de Productor: el medio va al par (1592,5 → 1592). */
export function redondearAlPar(valor: number): number {
  const base = Math.floor(valor), resto = valor - base
  if (Math.abs(resto - 0.5) > 1e-6) return Math.round(valor)
  return base % 2 === 0 ? base : base + 1
}

export interface CristalInclinado {
  largoMm: number
  anchoMm: number
  /** Diferencia de alto entre los dos lados del cristal. */
  caidaMm: number
}

export interface GeometriaInclinada {
  altoIzquierdoMm: number
  altoDerechoMm: number
  tapaMm: number
  /** Lo que baja la tapa sobre el eje de cada travesaño, de izquierda a derecha. */
  caidasTravesano: readonly number[]
  cristales: readonly CristalInclinado[]
}

export function geometriaInclinada(
  { baja, caidaMm }: InclinacionMarco, { anchoMm, altoMm }: MedidasDiseno, huecos: number,
): GeometriaInclinada {
  if (!HUECOS_DEMOSTRADOS[baja].includes(huecos)) throw new DisenoNoSoportado(`lado inclinado que baja a la ${baja} con ${huecos} huecos`)
  const pendiente = caidaMm / anchoMm
  // Lo que el grueso del perfil inclinado baja de más en la esquina corta.
  const esquina = Math.sqrt(1 + pendiente ** 2) - pendiente
  const interior = anchoMm - 2 * PERFIL
  const ancho = (interior - PERFIL * (huecos - 1)) / huecos
  const corto = altoMm - caidaMm, bajo = corto - PERFIL - PERFIL * esquina
  if (!(caidaMm > 0) || !(bajo > 0) || !(ancho > 0)) throw new DisenoNoSoportado('la caída del lado inclinado no cabe en el marco')
  // Diferencia entre la caída del hueco de luz y la que da la pendiente en ese ancho.
  const ajuste = caidaMm - PERFIL * (1 - esquina) - pendiente * interior

  const cristales = Array.from({ length: huecos }, (_, i): CristalInclinado => {
    // Desde el montante corto hasta el lado alto del cristal.
    const distancia = baja === 'derecha' ? interior - i * (ancho + PERFIL) : ancho + i * (ancho + PERFIL)
    let largoMm = bajo + pendiente * distancia, caida = pendiente * ancho
    if (baja === 'derecha') {
      if (huecos >= 3 && i < huecos - 1) largoMm -= pendiente * PERFIL
    } else if (huecos === 1) largoMm -= ajuste / 2
    else if (i === huecos - 1) { largoMm += ajuste / 2; caida -= ajuste / (huecos - 1) }
    return { largoMm: redondearAlPar(largoMm), anchoMm: redondearAlPar(ancho), caidaMm: caida }
  })
  if (cristales.some(c => !(c.largoMm > c.caidaMm))) throw new DisenoNoSoportado('la caída del lado inclinado no cabe en el marco')
  return {
    altoIzquierdoMm: baja === 'derecha' ? altoMm : corto, altoDerechoMm: baja === 'derecha' ? corto : altoMm,
    tapaMm: redondearAlPar(Math.hypot(anchoMm, caidaMm)),
    caidasTravesano: Array.from({ length: huecos - 1 }, (_, i) => {
      const x = anchoMm * (i + 1) / huecos
      return redondearAlPar(pendiente * (baja === 'derecha' ? x : anchoMm - x))
    }),
    cristales,
  }
}

function comprobarAlcance(raiz: NodoDiseno, nodos: readonly NodoDiseno[], divisiones: ReadonlyMap<number, Division>): Division | null {
  if (esMarcoPuerta(raiz) || (raiz.cortes ?? [1, 1, 1, 1]).some(c => c !== 1)) throw new DisenoNoSoportado('lado inclinado en un marco que no es de ventana a inglete')
  if (nodos.some(n => n.tipo === TIPO_NODO.hoja || n.tipo === TIPO_NODO.barrotillo)) throw new DisenoNoSoportado('lado inclinado con hojas o barrotillo')
  if (divisiones.size > 1) throw new DisenoNoSoportado('lado inclinado con divisiones anidadas')
  const division = [...divisiones.values()][0] ?? null
  if (division && (division.horizontal || division.invisible || division.travesanos.some(t =>
    (t.tipoCota ?? TIPO_COTA.equidistante) !== TIPO_COTA.equidistante || esTravesanoPuerta(t)))) {
    throw new DisenoNoSoportado('lado inclinado con travesaños que no son verticales equidistantes')
  }
  return division
}

/** Plantilla completa del fijo inclinado, en el orden de filas de Productor. */
export function generarInclinado(
  raiz: NodoDiseno, nodos: readonly NodoDiseno[], divisiones: ReadonlyMap<number, Division>, medidas: MedidasDiseno | undefined,
): FilaPlantillaCatalogo[] {
  const division = comprobarAlcance(raiz, nodos, divisiones)
  if (!medidas) throw new DisenoNoSoportado('lado inclinado sin las medidas del elemento')
  const huecos = division?.huecos.length ?? 1
  const g = geometriaInclinada(raiz.inclinacion!, medidas, huecos)
  const e = crearEmisor()

  const montante = { articulo: ARTICULO.marcoVertical, componente: '12', funcion: 'MV', posicionTrabajo: 'L', grupo: 'MV', ...SIN_APOYO }
  e.fila({ ...montante, formulaLargo: String(g.altoIzquierdoMm) })
  e.fila({ ...montante, formulaLargo: String(g.altoDerechoMm) })
  e.fila({ articulo: ARTICULO.marcoInferior, componente: '10', funcion: 'MH', posicionTrabajo: 'A', formulaLargo: 'A', grupo: 'MH', ...SIN_APOYO })
  e.fila({ articulo: ARTICULO.marcoSuperior, componente: '11', funcion: 'MD', posicionTrabajo: 'A', formulaLargo: String(g.tapaMm), grupo: 'MH', ...SIN_APOYO })
  const escuadra = { funcion: 'infHAesc', cantidad: 2, posicionTrabajo: 'L', formulaLargo: 'L', ...SIN_APOYO }
  e.fila({ ...escuadra, articulo: ARTICULO_ESCUADRA, componente: '58' })
  e.fila({ ...escuadra, articulo: '136', componente: '58R' })
  if (!division) e.manoObra({ disVidrio: MODULO_MO.hueco, formulaLargo: 'L', formulaAncho: 'A' })
  e.manoObra({ disVidrio: '1', formulaLargo: 'L', formulaAncho: 'A' })

  const largos = g.caidasTravesano.map(c => `L-${c}`)
  largos.forEach((largo, indice) => {
    e.fila({ articulo: ARTICULO.travesano, componente: '16', funcion: 'TM', posicionTrabajo: 'L', referenciaLargo: REFERENCIA.largo,
      formulaLargo: largo, formulaReferenciaLargo: largo, grupo: 'TMP', grupoIzquierdo: 'MH', grupoDerecho: 'MH' })
    // Mismo desplazamiento de la mano de obra de hueco que en el marco recto; las que
    // caen antes del primer hueco miden como los últimos travesaños (5 huecos: 352565).
    for (const posicion of [indice - largos.length + 1, indice - largos.length + 2]) {
      const largoHueco = posicion < 0 ? largos.at(posicion)! : 'L'
      e.manoObra({ disVidrio: MODULO_MO.hueco, referenciaLargo: REFERENCIA.largo, formulaLargo: largoHueco,
        formulaAncho: posicion < 0 ? null : `(A)/${huecos}`, formulaReferenciaLargo: largoHueco })
    }
  })

  const filasCristal: { id: number; lados: Partial<FilaPlantillaCatalogo> }[] = []
  for (const n of nodos) {
    if (n.tipo !== TIPO_NODO.vidrio) continue
    const i = division ? division.huecos.findIndex(h => h.id === n.contenidoEn) : n.contenidoEn === raiz.id ? 0 : -1
    if (i < 0) throw new DisenoNoSoportado('vidrio fuera de un hueco del lado inclinado')
    const cristal = g.cristales[i]!, propio = n.vidrio?.trim() || null
    const lados = { grupoIzquierdo: i === 0 ? 'MV' : 'TMP', grupoDerecho: i === huecos - 1 ? 'MV' : 'TMP', grupoSuperior: 'MH', grupoInferior: 'MH' }
    const largo = String(cristal.largoMm), ancho = String(cristal.anchoMm)
    const id = e.fila({ articulo: ARTICULO.vidrio, componente: '1', disVidrio: propio, referenciaLargo: REFERENCIA.largo,
      formulaLargo: largo, formulaAncho: ancho, formulaReferenciaLargo: largo, formulaReferenciaAncho: ancho, grupo: 'C', ...lados,
      caidaCristalMm: cristal.caidaMm, ...(propio ? { vidrioPropio: propio } : {}) })
    filasCristal.push({ id, lados })
  }
  if (filasCristal.length) e.manoObra({ disVidrio: MODULO_MO.acristalar, cantidad: filasCristal.length, formulaLargo: MODULO_MO.acristalar, ...SIN_APOYO })
  e.fila({ articulo: ARTICULO_FORMA_INCLINADA, formulaLargo: '1', formulaAncho: '0', ...SIN_APOYO })
  for (const c of filasCristal) {
    e.fila({ articulo: ARTICULO_FORMA_INCLINADA, funcion: 'JH', referenciaLargo: c.id, referenciaAncho: c.id, formulaLargo: '1', formulaAncho: '0',
      formulaReferenciaLargo: '1', formulaReferenciaAncho: '0', ...c.lados })
  }
  e.fila({ articulo: ARTICULO.final, formulaLargo: '0', formulaAncho: '0', ...SIN_APOYO })
  return e.cerrar()
}
