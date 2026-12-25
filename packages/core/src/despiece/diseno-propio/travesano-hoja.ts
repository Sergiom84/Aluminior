/**
 * Travesaños que parten el cristal de una hoja (`EstructurasDiseño.Tipo` 6 y 4 con
 * `ContenidoEn` en la hoja). Alcance demostrado con el catálogo (`1PZ`) y siete
 * documentos guardados: un solo nivel de travesaños horizontales, a cota fija o
 * equidistantes, en hojas de ventana y de puerta, solas o en pareja.
 */
import { ARTICULO, type Emisor } from './emisor.ts'
import type { FilasHoja } from './hoja.ts'
import { DisenoNoSoportado, medidasDivision, type Region } from './regiones.ts'
import { TIPO_COTA, TIPO_NODO, type NodoDiseno } from './tipos.ts'

const GRUPO = 'THP'

/** Cristal de cada hueco de la hoja: su medida y el perfil que tiene arriba y abajo. */
export interface HuecoDeHoja {
  hoja: NodoDiseno
  largo: string
  largoReferencia: string
  superior: string | null
  inferior: string | null
}

export function esTravesanoDeHoja(n: NodoDiseno, nodos: readonly NodoDiseno[]): boolean {
  return n.tipo === TIPO_NODO.travesano && n.material === 'H' && nodos.some(h => h.id === n.contenidoEn && h.tipo === TIPO_NODO.hoja)
}

const porOrden = (a: NodoDiseno, b: NodoDiseno) => (a.orden ?? 0) - (b.orden ?? 0)

/** Huecos (`Tipo` 4) de todas las hojas partidas, por id. `superior`/`inferior` nulos son el perfil de la hoja. */
export function resolverHuecosDeHoja(nodos: readonly NodoDiseno[], regionDeHoja: (hoja: NodoDiseno) => Region): Map<number, HuecoDeHoja> {
  const salida = new Map<number, HuecoDeHoja>()
  for (const hoja of nodos.filter(n => n.tipo === TIPO_NODO.hoja)) {
    const travesanos = nodos.filter(n => n.tipo === TIPO_NODO.travesano && n.contenidoEn === hoja.id).sort(porOrden)
    const huecos = nodos.filter(n => n.tipo === TIPO_NODO.huecoHoja && n.contenidoEn === hoja.id).sort(porOrden)
    if (!travesanos.length && !huecos.length) continue
    const primero = travesanos[0]
    if (!primero || huecos.length !== travesanos.length + 1) throw new DisenoNoSoportado('hoja con huecos incompletos')
    const tipoCota = primero.tipoCota ?? TIPO_COTA.equidistante
    for (const t of travesanos) {
      if (t.posicion !== 'HA' && t.posicion !== 'HB') throw new DisenoNoSoportado('travesaño vertical dentro de una hoja')
      if (t.material !== 'H' || (t.clase ?? 'V') !== 'V' || t.invisible) throw new DisenoNoSoportado('travesaño que no es de hoja')
      if ((t.division ?? t.id) !== (primero.division ?? primero.id)) throw new DisenoNoSoportado('varias divisiones en la misma hoja')
    }
    if (tipoCota !== TIPO_COTA.equidistante && tipoCota !== TIPO_COTA.fija) throw new DisenoNoSoportado('cota variable dentro de una hoja')
    const region = regionDeHoja(hoja)
    const largos = medidasDivision(region.largo, travesanos, huecos.length)
    const referencias = medidasDivision('REF', travesanos, huecos.length)
    huecos.forEach((h, i) => salida.set(h.id, {
      hoja, largo: largos[i]!, largoReferencia: referencias[i]!,
      superior: i === 0 ? null : GRUPO, inferior: i === huecos.length - 1 ? null : GRUPO,
    }))
  }
  for (const n of nodos) {
    if (n.tipo === TIPO_NODO.huecoHoja && !salida.has(n.id)) throw new DisenoNoSoportado('hueco de hoja sin su hoja')
  }
  return salida
}

/** Pieza del travesaño: apoya en los dos montantes y mide sobre el horizontal superior de la hoja. */
export function emitirTravesanoDeHoja(e: Emisor, filas: FilasHoja, region: Region) {
  e.fila({
    articulo: ARTICULO.travesanoHoja, componente: '18', funcion: 'TH', posicionTrabajo: 'A', tipoHoja: filas.tipoHoja,
    referenciaLargo: filas.superior, formulaLargo: region.ancho, formulaReferenciaLargo: 'REF',
    grupo: GRUPO, grupoIzquierdo: filas.grupo, grupoDerecho: filas.grupo,
  })
}
