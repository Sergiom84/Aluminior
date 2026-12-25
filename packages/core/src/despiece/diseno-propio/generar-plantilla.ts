/**
 * Plantilla de despiece de un diseño propio, como la que Productor guarda en
 * `EstructurasArticulos` (`TipoDoc = VPRES`) al aceptar `Diseño V3`.
 *
 * Alcance demostrado contra el catálogo y los documentos reales: marco normal
 * o de puerta recto con travesaños de marco (equidistantes o a cota fija, anidados),
 * vidrio por hueco, barrotillo interior, hojas abatibles u oscilobatientes
 * sueltas, parejas practicables u oscilobatientes y el fijo con el lado
 * superior inclinado (`inclinado.ts`). Lo demás se devuelve como no soportado:
 * nunca se inventa una plantilla.
 */
import type { FilaPlantillaCatalogo } from '../linea-catalogo/tipos.ts'
import { ARTICULO, ARTICULO_ESCUADRA, MODULO_MO, REFERENCIA, SIN_APOYO, crearEmisor, sobreReferencia, type Emisor } from './emisor.ts'
import { emitirHoja, emitirHojaDePareja, type FilasHoja } from './hoja.ts'
import { generarInclinado } from './inclinado.ts'
import {
  DisenoNoSoportado, esMarcoPuerta, esTravesanoPuerta, grupoTravesano, resolverRegiones, type Division, type Region,
} from './regiones.ts'
import { emitirTravesanoDeHoja, esTravesanoDeHoja, resolverHuecosDeHoja } from './travesano-hoja.ts'
import { TIPO_NODO, type EntradaDisenoPropio, type NodoDiseno, type PlantillaDisenoPropio } from './tipos.ts'

/** Perfiles, escuadra y mano de obra del marco: el de ventana distingue los horizontales, el de puerta (`PTA`) no. */
const MARCO = {
  ventana: { vertical: [ARTICULO.marcoVertical, '12', 'MV'], superior: [ARTICULO.marcoSuperior, '11', 'MH'], inferior: [ARTICULO.marcoInferior, '10', 'MH'], escuadra: [ARTICULO_ESCUADRA, '58'], modulo: '1' },
  puerta: { vertical: ['55', '13', 'MG'], superior: ['56', '14', 'MG'], inferior: ['56', '14', 'MG'], escuadra: ['106', '59'], modulo: '2' },
} as const

function comprobarAlcance(entrada: EntradaDisenoPropio): NodoDiseno {
  if (entrada.fijoIndependiente) throw new DisenoNoSoportado('fijo independiente de corredera')
  const conocidos = new Set<number>(Object.values(TIPO_NODO))
  const raices = entrada.nodos.filter(n => n.tipo === TIPO_NODO.marco)
  if (raices.length !== 1) throw new DisenoNoSoportado('diseño sin un único marco')
  const raiz = raices[0]!
  if (!['NOR', 'PTA'].includes(raiz.tipoMarco ?? 'NOR')) throw new DisenoNoSoportado(`marco ${raiz.tipoMarco}`)
  for (const n of entrada.nodos) {
    if (!conocidos.has(n.tipo)) throw new DisenoNoSoportado(`nodo de tipo ${n.tipo}`)
    if (n.curva) throw new DisenoNoSoportado('diseño con curva')
    if (n.tipo === TIPO_NODO.travesano && !n.invisible && !esTravesanoDeHoja(n, entrada.nodos) && ((n.material ?? 'M') !== 'M' || !['V', 'P'].includes(n.clase ?? 'V'))) throw new DisenoNoSoportado('travesaño que no es de marco')
  }
  return raiz
}

/** Grupos de los extremos del marco vertical: a inglete no apoya; recto, entre los horizontales. */
function extremosMarcoVertical(raiz: NodoDiseno): 'E' | 'MH' | 'MG' {
  const cortes = raiz.cortes ?? [1, 1, 1, 1]
  if (cortes.every(c => c === 1)) return 'E'
  if (cortes.every(c => c === 2)) return esMarcoPuerta(raiz) ? 'MG' : 'MH'
  throw new DisenoNoSoportado('marco con cortes distintos en sus esquinas')
}

export function generarPlantillaDisenoPropio(entrada: EntradaDisenoPropio): PlantillaDisenoPropio {
  try {
    return { ok: true, filas: generar(entrada) }
  } catch (error) {
    if (error instanceof DisenoNoSoportado) return { ok: false, motivo: error.message }
    throw error
  }
}

function emitirMarco(e: Emisor, raiz: NodoDiseno, conHuecoPropio: boolean) {
  const extremo = extremosMarcoVertical(raiz)
  const { escuadra, modulo, ...perfiles } = MARCO[esMarcoPuerta(raiz) ? 'puerta' : 'ventana']
  const perfil = (lado: keyof typeof perfiles) => ({ articulo: perfiles[lado][0], componente: perfiles[lado][1], grupo: perfiles[lado][2] })
  const vertical = { ...perfil('vertical'), funcion: 'MV', posicionTrabajo: 'L', formulaLargo: 'L', grupoIzquierdo: extremo, grupoDerecho: extremo }
  e.fila(vertical)
  e.fila(vertical)
  e.fila({ ...perfil('superior'), funcion: 'MH', posicionTrabajo: 'A', formulaLargo: 'A', ...SIN_APOYO })
  e.fila({ ...perfil('inferior'), funcion: 'MH', posicionTrabajo: 'A', formulaLargo: 'A', ...SIN_APOYO })
  e.fila({ articulo: escuadra[0], componente: escuadra[1], funcion: 'infHAesc', cantidad: 4, posicionTrabajo: 'L', formulaLargo: 'L', ...SIN_APOYO })
  if (conHuecoPropio) e.manoObra({ disVidrio: MODULO_MO.hueco, formulaLargo: 'L', formulaAncho: 'A' })
  e.manoObra({ disVidrio: modulo, formulaLargo: 'L', formulaAncho: 'A' })
}

/** Travesaño y la mano de obra de los huecos finales que deja; `ocupadas` son los que llevan dentro otra división o una hoja. */
function emitirTravesano(e: Emisor, n: NodoDiseno, d: Division, regiones: Map<number, Region>, ocupadas: Set<number>) {
  const largo = d.horizontal ? d.region.ancho : d.region.largo
  e.fila({
    articulo: esTravesanoPuerta(n) ? ARTICULO.travesanoPuerta : ARTICULO.travesano, componente: esTravesanoPuerta(n) ? '17M' : '16', funcion: 'TM', posicionTrabajo: d.horizontal ? 'A' : 'L',
    referenciaLargo: d.horizontal ? REFERENCIA.ancho : REFERENCIA.largo, formulaLargo: largo, formulaReferenciaLargo: sobreReferencia(largo),
    grupo: grupoTravesano(n), grupoIzquierdo: d.horizontal ? d.region.izquierda : d.region.superior, grupoDerecho: d.horizontal ? d.region.derecha : d.region.inferior,
  })
  const manoObraHueco = (formulaLargo: string, formulaAncho: string | null, formulaReferenciaLargo: string) =>
    e.manoObra({ disVidrio: MODULO_MO.hueco, referenciaLargo: REFERENCIA.largo, formulaLargo, formulaAncho, formulaReferenciaLargo })
  // Productor da a cada travesaño dos filas de mano de obra de hueco, desplazadas
  // tantos huecos hacia atrás como travesaños hermanos tiene. Las que caen antes del
  // primer hueco salen sin ancho y con la medida del propio travesaño. Reproducido
  // tal cual en `03H`, `03V`, `04F` y `06` del catálogo: cambia los minutos del precio.
  const indice = d.travesanos.indexOf(n), desplazamiento = d.travesanos.length - 1
  for (const posicion of [indice - desplazamiento, indice - desplazamiento + 1]) {
    const hueco = d.huecos[posicion]
    if (!hueco) manoObraHueco(largo, null, d.horizontal ? largo : sobreReferencia(largo))
    else if (!ocupadas.has(hueco.id)) { const r = regiones.get(hueco.id)!; manoObraHueco(r.largo, r.ancho, sobreReferencia(r.largo)) }
  }
}

function generar(entrada: EntradaDisenoPropio): FilaPlantillaCatalogo[] {
  const raiz = comprobarAlcance(entrada)
  const nodos = [...entrada.nodos].sort((a, b) => a.id - b.id)
  const { regiones, divisiones, divididas } = resolverRegiones(nodos, raiz)
  if (raiz.inclinacion) return generarInclinado(raiz, nodos, divisiones, entrada.medidas)
  const hojas = nodos.filter(n => n.tipo === TIPO_NODO.hoja)
  const ocupadas = new Set([...divididas, ...hojas.map(h => h.contenidoEn)])
  const region = (id: number): Region => {
    const r = regiones.get(id)
    if (!r) throw new DisenoNoSoportado('nodo fuera de un hueco del diseño')
    return r
  }
  const huecosDeHoja = resolverHuecosDeHoja(nodos, h => region(h.contenidoEn))
  const e = crearEmisor()
  emitirMarco(e, raiz, !ocupadas.has(raiz.id))

  const filaVidrio = new Map<number, number>(), filasHoja = new Map<number, FilasHoja>(), parejas = new Set<number>()
  let vidrios = 0
  for (const n of nodos) {
    if (esTravesanoDeHoja(n, nodos)) {
      const filas = filasHoja.get(n.contenidoEn)
      if (!filas) throw new DisenoNoSoportado('travesaño anterior a su hoja')
      emitirTravesanoDeHoja(e, filas, region(nodos.find(h => h.id === n.contenidoEn)!.contenidoEn))
    } else if (n.tipo === TIPO_NODO.travesano) {
      const d = divisiones.get(n.division ?? n.id)!
      if (!d.invisible) emitirTravesano(e, n, d, regiones, ocupadas)
    } else if (n.tipo === TIPO_NODO.hoja) {
      if (divididas.has(n.contenidoEn)) throw new DisenoNoSoportado('hoja en un hueco partido')
      const pareja = [...divisiones.values()].find(d => d.invisible && d.huecos.some(h => h.id === n.contenidoEn))
      if (!pareja) { filasHoja.set(n.id, emitirHoja(e, n, region(n.contenidoEn), n.contenidoEn === raiz.id)); continue }
      // Pareja de hojas: una en cada hueco de la separación invisible, la izquierda primero.
      const numero = pareja.huecos.findIndex(h => h.id === n.contenidoEn) + 1
      const completa = pareja.huecos.length === 2 && !pareja.horizontal && pareja.huecos.every(h => hojas.some(o => o.contenidoEn === h.id && o.tipoHoja === n.tipoHoja))
      if (!completa || numero !== parejas.size % 2 + 1) throw new DisenoNoSoportado('conjunto de hojas sin regla')
      parejas.add(n.id)
      filasHoja.set(n.id, emitirHojaDePareja(e, { nodo: n, region: region(n.contenidoEn) }, numero as 1 | 2, pareja.region, pareja.contenidaEn === raiz.id))
    } else if (n.tipo === TIPO_NODO.vidrio) {
      const parte = huecosDeHoja.get(n.contenidoEn), contenedor = parte?.hoja ?? nodos.find(c => c.id === n.contenidoEn)
      const hoja = filasHoja.get(contenedor?.id ?? -1)
      if (!hoja && contenedor?.tipo === TIPO_NODO.hoja) throw new DisenoNoSoportado('vidrio anterior a su hoja')
      const r = region(hoja ? contenedor!.contenidoEn : n.contenidoEn), propio = n.vidrio?.trim() || null
      vidrios++
      filaVidrio.set(n.id, e.fila({
        articulo: ARTICULO.vidrio, componente: '1', disVidrio: propio, formulaLargo: parte?.largo ?? r.largo, formulaAncho: r.ancho, grupo: 'C',
        // Dentro de una hoja el cristal mide sobre los perfiles de la hoja; en un hueco, sobre el marco.
        ...(hoja
          ? { tipoHoja: hoja.tipoHoja, referenciaLargo: hoja.vertical, referenciaAncho: hoja.superior, formulaReferenciaLargo: parte?.largoReferencia ?? 'REF', formulaReferenciaAncho: 'REF',
              grupoIzquierdo: hoja.grupo, grupoDerecho: hoja.grupo, grupoSuperior: parte?.superior ?? hoja.grupo, grupoInferior: parte?.inferior ?? hoja.grupo }
          : { referenciaLargo: REFERENCIA.largo, referenciaAncho: REFERENCIA.ancho, formulaReferenciaLargo: sobreReferencia(r.largo), formulaReferenciaAncho: sobreReferencia(r.ancho),
              grupoIzquierdo: r.izquierda, grupoDerecho: r.derecha, grupoSuperior: r.superior, grupoInferior: r.inferior }),
        ...(propio ? { vidrioPropio: propio } : {}),
      }))
    } else if (n.tipo === TIPO_NODO.barrotillo) {
      const cristal = filaVidrio.get(n.contenidoEn), vidrio = nodos.find(v => v.id === n.contenidoEn)
      if (!cristal || !vidrio) throw new DisenoNoSoportado('barrotillo sin su vidrio')
      const parte = huecosDeHoja.get(vidrio.contenidoEn), idHoja = parte?.hoja.id ?? vidrio.contenidoEn
      const hoja = filasHoja.has(idHoja) ? nodos.find(h => h.id === idHoja)! : null
      const r = region(hoja ? hoja.contenidoEn : vidrio.contenidoEn), articulo = n.articulo?.trim() || 'BI'
      const barra = { tipoHoja: filasHoja.get(idHoja)?.tipoHoja ?? '-1', articulo, componente: articulo, referenciaLargo: cristal, formulaReferenciaLargo: 'REF', grupo: 'BI', grupoIzquierdo: 'C', grupoDerecho: 'C' }
      e.fila({ ...barra, cantidad: n.horizontales ?? 0, posicionTrabajo: 'A', formulaLargo: r.ancho })
      e.fila({ ...barra, cantidad: n.verticales ?? 0, posicionTrabajo: 'L', formulaLargo: parte?.largo ?? r.largo })
    }
  }
  if (vidrios > 0) e.manoObra({ disVidrio: MODULO_MO.acristalar, cantidad: vidrios, formulaLargo: MODULO_MO.acristalar, ...SIN_APOYO })
  if (parejas.size > 0) e.manoObra({ disVidrio: MODULO_MO.pareja, formulaLargo: MODULO_MO.pareja, ...SIN_APOYO })
  // El artículo de cierre solo acompaña a los diseños sin hoja.
  if (hojas.length === 0) e.fila({ articulo: ARTICULO.final, formulaLargo: '0', formulaAncho: '0', ...SIN_APOYO })
  return e.cerrar()
}
