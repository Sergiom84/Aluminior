import type { ClaseTravesano, NodoVisual, PlantillaDiseno } from './diseno.ts'
import { simboloCotaDivision } from './simbolo-cota-division.ts'
import { aperturaTipoHoja, MARCOS_DIBUJABLES, tipoHojaConservado } from './tipos-hoja-catalogo.ts'

/** Entrada de catálogo normalizada; nunca contiene instancias de documentos. */
export interface NodoCatalogo {
  id: number
  tipo: number
  padre: number
  division: number
  posicion: number
  travesano: string
  invisible: boolean
  hoja: number
  numeroHoja: number
  tipoCota: number
  cota: number
  equidistantes: number
  marco: string
  variantes: readonly string[]
  /** TipoCurva: 0 recto; cualquier otro valor es arco o inclinación. */
  curva?: number
}

export interface EstructuraCatalogo {
  codigo: string
  descripcion: string
  familiaCodigo: string
  anchoMm: number
  altoMm: number
  nodos: readonly NodoCatalogo[]
  /** Cotas de línea de la estructura (`estructura_cotas`); sirven para saber qué símbolo gobierna cada travesaño. */
  cotas?: readonly { simbolo: string; nombre: string | null }[]
  claseTravesano?: ClaseTravesano
}

export type ResultadoPlantilla =
  | { estado: 'dibujable'; plantilla: PlantillaDiseno; familiaCodigo: string }
  | { estado: 'pendiente'; motivos: readonly string[] }

const apertura = (nodo: NodoCatalogo) => aperturaTipoHoja(nodo.hoja, nodo.numeroHoja)

/** Candidata visual, NO acreditación de valoración ni fabricación.
 * TipoCota=1 conserva la distancia física y las proporciones iniciales; la 2 es
 * la misma distancia, pero ninguna cota de la línea la cambia.
 */
export function generarPlantillaCatalogo(entrada: EstructuraCatalogo): ResultadoPlantilla {
  const motivos = new Set<string>()
  const { nodos } = entrada
  if (![entrada.anchoMm, entrada.altoMm].every(n => Number.isFinite(n) && n > 0)) {
    motivos.add('medidas no válidas')
  }
  if (!nodos.length) motivos.add('sin árbol de diseño')
  if (new Set(nodos.map(n => n.id)).size !== nodos.length) motivos.add('identificadores duplicados')
  for (const nodo of nodos) {
    if (![nodo.id, nodo.tipo, nodo.padre, nodo.division, nodo.posicion, nodo.hoja,
      nodo.numeroHoja, nodo.tipoCota, nodo.equidistantes].every(Number.isInteger) ||
      !Number.isFinite(nodo.cota)) motivos.add('nodo con campos numéricos inválidos')
    if (![1, 2, 3, 5, 6].includes(nodo.tipo)) motivos.add(`tipo de nodo ${nodo.tipo}`)
    if (nodo.tipo === 3 && !apertura(nodo)) motivos.add(`tipo de hoja ${nodo.hoja}/${nodo.numeroHoja}`)
    for (const variante of nodo.variantes) motivos.add(`variante ${variante}`)
    if (nodo.curva) motivos.add('curva sin representar')
    if (nodo.tipo === 1 && !MARCOS_DIBUJABLES.has(nodo.marco)) motivos.add(`marco ${nodo.marco || 'vacío'}`)
    if (nodo.tipo === 6 && !['HA', 'HB', 'VI', 'VD'].includes(nodo.travesano)) {
      motivos.add(`travesaño ${nodo.travesano || 'vacío'}`)
    }
  }
  const raices = nodos.filter(n => n.tipo === 1 && n.padre === -1)
  if (raices.length !== 1) motivos.add('marco raíz no único')
  if (motivos.size) return { estado: 'pendiente', motivos: [...motivos].sort() }
  const vistos = new Set<number>()
  const simbolos = simboloCotaDivision(nodos, entrada.cotas ?? [])
  const fallar = (motivo: string): never => { throw new Error(motivo) }
  const visitar = (nodo: NodoCatalogo, ancho: number, alto: number, profundidad = 0): NodoVisual => {
    if (profundidad > 64) return fallar('profundidad de diseño excesiva')
    if (vistos.has(nodo.id)) return fallar('ciclo o nodo compartido')
    vistos.add(nodo.id)
    const hijos = nodos.filter(n => n.padre === nodo.id)
    if (nodo.tipo === 5) {
      if (hijos.length) return fallar('vidrio con descendientes')
      return { tipo: 'hueco', id: `nodo-${nodo.id}`, apertura: 'fijo' }
    }
    if (nodo.tipo === 3) {
      if (hijos.length !== 1 || hijos[0].tipo !== 5) return fallar('hoja con superficie no simple')
      visitar(hijos[0], ancho, alto, profundidad + 1)
      const tipo = apertura(nodo)!
      const conservado = tipoHojaConservado(nodo.hoja)
      return { tipo: 'hueco', id: `nodo-${nodo.id}`, apertura: tipo,
        ...(conservado ? { tipoHoja: conservado } : {}),
        ...(tipo === 'corredera' ? { manilla: false } : {}) }
    }
    const divisiones = hijos.filter(n => n.tipo === 6)
    if (!divisiones.length) {
      if (hijos.length !== 1) return fallar('contenido sin división no único')
      return visitar(hijos[0], ancho, alto, profundidad + 1)
    }
    const trav = divisiones[0]
    const huecos = hijos.filter(n => n.tipo === 2).sort((a, b) => a.posicion - b.posicion)
    if (hijos.length !== divisiones.length + huecos.length ||
        huecos.length !== divisiones.length + 1 ||
        huecos.some((n, i) => n.posicion !== i + 1 || n.division !== trav.division) ||
        divisiones.some(n => n.division !== trav.division || n.travesano !== trav.travesano || n.invisible !== trav.invisible ||
          n.tipoCota !== trav.tipoCota || n.cota !== trav.cota || n.equidistantes !== trav.equidistantes)) {
      return fallar('división no regular')
    }
    divisiones.forEach(n => vistos.add(n.id))
    const eje = trav.travesano.startsWith('H') ? 'horizontal' : 'vertical'
    const longitud = eje === 'horizontal' ? alto : ancho
    let medidas: number[]
    if (trav.tipoCota === 0 && trav.cota === 0 && trav.equidistantes === huecos.length) {
      medidas = huecos.map(() => longitud / huecos.length)
    } else if ((trav.tipoCota === 1 || trav.tipoCota === 2) && huecos.length === 2 && trav.cota > 0 && trav.cota < longitud) {
      medidas = ['HB', 'VD'].includes(trav.travesano)
        ? [longitud - trav.cota, trav.cota] : [trav.cota, longitud - trav.cota]
    } else return fallar('regla de cota sin verificar')
    return {
      tipo: 'division', id: `division-${trav.id}`, eje,
      separador: trav.invisible ? 'division-invisible' : 'travesano',
      ...(trav.tipoCota !== 0 ? { cotaFija: {
        desde: ['HB', 'VD'].includes(trav.travesano) ? 'fin' as const : 'inicio' as const,
        mm: trav.cota,
        ...(trav.tipoCota === 2 ? { fija: true as const }
          : simbolos.get(trav.division) ? { simbolo: simbolos.get(trav.division) } : {}),
      } } : {}),
      hijos: huecos.map((h, i) => ({ proporcion: medidas[i], nodo: visitar(h,
        eje === 'vertical' ? medidas[i] : ancho, eje === 'horizontal' ? medidas[i] : alto, profundidad + 1) })),
    }
  }
  try {
    const composicion = visitar(raices[0], entrada.anchoMm, entrada.altoMm)
    if (vistos.size !== nodos.length) return { estado: 'pendiente', motivos: ['nodos huérfanos'] }
    return {
      estado: 'dibujable', familiaCodigo: entrada.familiaCodigo,
      plantilla: { codigo: entrada.codigo, descripcion: entrada.descripcion, familiaCodigo: entrada.familiaCodigo,
        familia: 'CATALOGO', anchoMm: entrada.anchoMm, altoMm: entrada.altoMm, composicion,
        ...(raices[0].marco !== 'NOR' ? { marco: raices[0].marco } : {}),
        ...(nodos.some(n => n.tipo === 6 && n.tipoCota === 2) ? { antesSinDibujo: true as const } : {}),
        ...(entrada.claseTravesano ? { claseTravesano: entrada.claseTravesano } : {}) },
    }
  } catch (error) {
    return { estado: 'pendiente', motivos: [error instanceof Error ? error.message : 'árbol inválido'] }
  }
}
