/**
 * Sembrado del árbol `NodoDiseno[]` editable a partir de un módulo de catálogo
 * cuando aún no lleva `disenoPropio` persistido.
 */
import {
  esHojaPuerta, generarPlantillaDisenoPropio, TIPO_COTA, TIPO_NODO,
  type NodoDiseno, type PosicionTravesano,
} from '../../despiece/diseno-propio/index.ts'
import type { ModuloCerramiento } from '../cerramiento.ts'
import { cotasEfectivasModulo } from '../cotas-cerramiento.ts'
import { plantillaDiseno, type AperturaVisual, type NodoVisual, type PlantillaDiseno } from '../diseno.ts'
import type { DisenoPropioModulo } from './composicion-visual.ts'
import { claseTravesanoDeMarco } from './clase-travesano.ts'
import { normalizarArbolDiseno } from './normalizar.ts'

export { normalizarArbolDiseno }

const TIPO_HOJA_POR_APERTURA: Partial<Record<AperturaVisual, 1 | 2 | 5 | 6>> = {
  'abatible-derecha': 1,
  'abatible-izquierda': 2,
  'oscilobatiente-derecha': 5,
  'oscilobatiente-izquierda': 6,
}

function tipoParejaVisual(izquierda: AperturaVisual, derecha: AperturaVisual): 7 | 8 | 9 | null {
  if (izquierda === 'abatible-izquierda' && derecha === 'abatible-derecha') return 7
  if (izquierda === 'abatible-izquierda' && derecha === 'oscilobatiente-derecha') return 8
  if (izquierda === 'oscilobatiente-izquierda' && derecha === 'abatible-derecha') return 9
  return null
}

/**
 * Un `cotaFija` horizontal del catálogo es `TipoCota = 1` (FI desde abajo, FS
 * desde arriba), no una medida congelada. El valor lo da la línea si ya lo
 * tiene; si no, el mm de la plantilla, que es el defecto de catálogo.
 */
function cotaHorizontalDeLinea(modulo: ModuloCerramiento, simbolo: 'FI' | 'FS'): number | null {
  const valor = cotasEfectivasModulo(modulo)?.[simbolo]
  return typeof valor === 'number' && Number.isFinite(valor) && valor > 0 ? valor : null
}

/** Medida de un fijo lateral: la de la línea si ya la tiene; si no, la de la plantilla. */
function cotaLateralDeLinea(modulo: ModuloCerramiento, cota: { mm: number; simbolo?: string }): number {
  const valor = cota.simbolo ? cotasEfectivasModulo(modulo)?.[cota.simbolo] : undefined
  return typeof valor === 'number' && Number.isFinite(valor) && valor > 0 ? valor : cota.mm
}

export function plantillaAdmiteCotaHorizontal(estructuraCodigo: string, simbolo: 'FI' | 'FS'): boolean {
  const plantilla = plantillaDiseno(estructuraCodigo)
  if (!plantilla) return false
  const desde = simbolo === 'FI' ? 'fin' : 'inicio'
  const visitar = (nodo: NodoVisual): boolean => {
    if (nodo.tipo !== 'division') return false
    if (nodo.eje === 'horizontal' && !nodo.cotaFija?.fija && nodo.cotaFija?.desde === desde) return true
    return nodo.hijos.some(hijo => visitar(hijo.nodo))
  }
  return visitar(plantilla.composicion)
}

/** Accesorio de diseño de la hoja: manilla de ventana o cierre de puerta. */
const accesoriosHoja = (tipoHoja: number, lleva: boolean) => lleva ? [esHojaPuerta(tipoHoja) ? 'CM' : 'MI'] : []

/** Diseño editable de una plantilla de dibujo, sin consultar el catálogo registrado. */
export function sembrarDesdePlantilla(plantilla: PlantillaDiseno, modulo: ModuloCerramiento): DisenoPropioModulo | null {
  const tipoMarco = plantilla.marco ?? 'NOR'
  const clase = plantilla.claseTravesano ?? claseTravesanoDeMarco(tipoMarco)
  // Con travesaños de las dos clases no se sabe cuál lleva cada hueco: no se inventa.
  if (clase === 'mixta' || plantilla.disenoEspecifico === false) return null
  const crudos: NodoDiseno[] = [
    { id: 0, tipo: TIPO_NODO.marco, contenidoEn: -1, tipoMarco, cortes: [1, 1, 1, 1] },
  ]
  let secuencia = 1
  const sig = () => secuencia++

  const poblar = (nodo: NodoVisual, contenedorId: number): boolean => {
    if (nodo.tipo === 'hueco') {
      if (nodo.apertura === 'fijo') {
        const vidId = sig()
        crudos.push({ id: vidId, tipo: TIPO_NODO.vidrio, contenidoEn: contenedorId, vidrio: null })
        if (nodo.barrotillo) {
          crudos.push({
            id: sig(), tipo: TIPO_NODO.barrotillo, contenidoEn: vidId, articulo: 'BI',
            horizontales: nodo.barrotillo.horizontales, verticales: nodo.barrotillo.verticales,
          })
        }
        return true
      }
      const tipoHoja = nodo.tipoHoja ?? TIPO_HOJA_POR_APERTURA[nodo.apertura]
      if (!tipoHoja) return false
      const hojaId = sig()
      crudos.push(
        { id: hojaId, tipo: TIPO_NODO.hoja, contenidoEn: contenedorId, tipoHoja, clase: 'V', vierteaguas: true, cortes: [1, 1, 1, 1], accesorios: accesoriosHoja(tipoHoja, nodo.manilla ?? true) },
        { id: sig(), tipo: TIPO_NODO.vidrio, contenidoEn: hojaId, vidrio: null },
      )
      return true
    }

    if (nodo.separador === 'union' || nodo.hijos.length < 2) return false
    if (nodo.separador === 'division-invisible') {
      if (nodo.eje !== 'vertical' || nodo.hijos.length !== 2) return false
      const h0 = nodo.hijos[0]!.nodo, h1 = nodo.hijos[1]!.nodo
      if (h0.tipo !== 'hueco' || h1.tipo !== 'hueco') return false
      const pareja = h0.tipoHoja ?? tipoParejaVisual(h0.apertura, h1.apertura)
      if (!pareja) return false
      const divId = sig(), huecoIzq = sig(), huecoDer = sig()
      crudos.push(
        { id: divId, tipo: TIPO_NODO.travesano, contenidoEn: contenedorId, posicion: 'VI', division: divId, orden: 1, tipoCota: TIPO_COTA.equidistante, material: 'M', clase: null, invisible: true },
        { id: huecoIzq, tipo: TIPO_NODO.hueco, contenidoEn: contenedorId, division: divId, orden: 1 },
        { id: huecoDer, tipo: TIPO_NODO.hueco, contenidoEn: contenedorId, division: divId, orden: 2 },
      )
      for (const [idx, h] of [h0, h1].entries()) {
        const hojaId = sig()
        const manilla = h.manilla ?? (pareja === 9 ? idx === 0 : idx === 1)
        crudos.push(
          { id: hojaId, tipo: TIPO_NODO.hoja, contenidoEn: idx === 0 ? huecoIzq : huecoDer, tipoHoja: pareja, clase: 'V', vierteaguas: true, cortes: [1, 1, 1, 1], accesorios: accesoriosHoja(pareja, manilla) },
          { id: sig(), tipo: TIPO_NODO.vidrio, contenidoEn: hojaId, vidrio: null },
        )
      }
      return true
    }

    const tieneCota = Boolean(nodo.cotaFija)
    if (!tieneCota) {
      const primeraProp = nodo.hijos[0]!.proporcion
      if (nodo.hijos.some(h => h.proporcion !== primeraProp)) return false
    } else if (nodo.hijos.length !== 2) return false

    const simbolo = tieneCota && !nodo.cotaFija!.fija && nodo.eje === 'horizontal'
      ? (nodo.cotaFija!.desde === 'fin' ? 'FI' as const : 'FS' as const)
      : null
    const posicion: PosicionTravesano = nodo.eje === 'horizontal'
      ? (nodo.cotaFija?.desde === 'fin' ? 'HB' : 'HA')
      : (nodo.cotaFija?.desde === 'fin' ? 'VD' : 'VI')
    const divId = sig()
    for (let i = 0; i < nodo.hijos.length - 1; i++) {
      const tId = i === 0 ? divId : sig()
      crudos.push({
        id: tId, tipo: TIPO_NODO.travesano, contenidoEn: contenedorId, posicion,
        division: divId, orden: i + 1,
        tipoCota: simbolo ? TIPO_COTA.variable : (tieneCota ? TIPO_COTA.fija : TIPO_COTA.equidistante),
        cota: simbolo ? (cotaHorizontalDeLinea(modulo, simbolo) ?? nodo.cotaFija!.mm) : (tieneCota ? cotaLateralDeLinea(modulo, nodo.cotaFija!) : 0),
        ...(simbolo ? { simbolo } : {}),
        material: 'M', clase,
      })
    }
    const huecosIds = nodo.hijos.map((_, i) => {
      const hId = sig()
      crudos.push({ id: hId, tipo: TIPO_NODO.hueco, contenidoEn: contenedorId, division: divId, orden: i + 1 })
      return hId
    })
    return nodo.hijos.every((h, i) => poblar(h.nodo, huecosIds[i]!))
  }

  if (!poblar(plantilla.composicion, 0)) return null
  const normalizado = normalizarArbolDiseno(crudos)
  return generarPlantillaDisenoPropio({ nodos: normalizado.nodos }).ok ? normalizado : null
}

export function sembrarDisenoPropioModulo(modulo: ModuloCerramiento): DisenoPropioModulo | null {
  if (modulo.disenoPropio) {
    return {
      nodos: modulo.disenoPropio.nodos.map(n => ({
        ...n,
        ...(n.cortes ? { cortes: [...n.cortes] } : {}),
        ...(n.accesorios ? { accesorios: [...n.accesorios] } : {}),
        ...(n.inclinacion ? { inclinacion: { ...n.inclinacion } } : {}),
      })),
    }
  }
  const plantilla = plantillaDiseno(modulo.estructuraCodigo)
  if (!plantilla) return null
  if (plantilla.codigo === '1OFI') {
    const fiMm = typeof modulo.fiMm === 'number' && Number.isFinite(modulo.fiMm) ? modulo.fiMm : 300
    return normalizarArbolDiseno([
      { id: 0, tipo: TIPO_NODO.marco, contenidoEn: -1, tipoMarco: 'NOR', cortes: [1, 1, 1, 1] },
      { id: 1, tipo: TIPO_NODO.travesano, contenidoEn: 0, posicion: 'HB', division: 1, orden: 1, tipoCota: TIPO_COTA.variable, cota: fiMm, simbolo: 'FI', material: 'M', clase: 'V' },
      { id: 2, tipo: TIPO_NODO.hueco, contenidoEn: 0, division: 1, orden: 1 },
      { id: 3, tipo: TIPO_NODO.hueco, contenidoEn: 0, division: 1, orden: 2 },
      { id: 4, tipo: TIPO_NODO.hoja, contenidoEn: 2, tipoHoja: 6, clase: 'V', vierteaguas: true, cortes: [1, 1, 1, 1], accesorios: ['MI'] },
      { id: 5, tipo: TIPO_NODO.vidrio, contenidoEn: 4, vidrio: null },
      { id: 6, tipo: TIPO_NODO.vidrio, contenidoEn: 3, vidrio: null },
    ])
  }
  return sembrarDesdePlantilla(plantilla, modulo)
}

/** Cotas FI/FS del diseño que la plantilla visual admite. No inventa FI en un fijo sin esa cota. */
export function cotasHorizontalesDelDiseno(
  estructuraCodigo: string,
  diseno: DisenoPropioModulo,
): Partial<Record<'FI' | 'FS', number>> {
  const salida: Partial<Record<'FI' | 'FS', number>> = {}
  for (const nodo of diseno.nodos) {
    if (nodo.tipo !== TIPO_NODO.travesano || nodo.tipoCota !== TIPO_COTA.variable) continue
    const simbolo = nodo.simbolo?.trim()
    if (simbolo !== 'FI' && simbolo !== 'FS') continue
    if (!plantillaAdmiteCotaHorizontal(estructuraCodigo, simbolo)) continue
    if (typeof nodo.cota === 'number' && Number.isFinite(nodo.cota) && nodo.cota > 0) salida[simbolo] = nodo.cota
  }
  return salida
}
