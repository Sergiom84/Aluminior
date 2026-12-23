import {
  disenoReproduceCatalogo, generarPlantillaCatalogo,
  type ClaseTravesano, type NodoCatalogo, type PiezaCatalogo, type PlantillaDiseno,
} from '@aluminior/core/estructuras'

export interface FilaEstructuraCatalogo {
  codigo: string
  descripcion: string
  familia: string | null
  disAnchoMm: number | null
  disAltoMm: number | null
}

export interface FilaNodoCatalogo {
  estructuraCodigo: string
  idItem: number
  tipo: number
  contenidoEn: number | null
  idTravesano: number | null
  posicionHueco: number | null
  tipoTravesano: string | null
  invisible: boolean
  tipoHoja: number | null
  numeroHoja: number | null
  tipoCota: number | null
  cota: string | number | null
  equidistantes: number | null
  tipoMarco: string | null
  tipoCurva: number | null
}

export interface FilaCotaDiseno {
  estructuraCodigo: string
  simbolo: string
  nombre: string | null
}

/** Pieza distinta del despiece de catálogo de una estructura. */
export interface FilaPiezaDespiece extends PiezaCatalogo {
  estructuraCodigo: string
}

/** Travesaño del despiece: componente `16` de ventana y `17M` de puerta. */
function claseDeTravesano(piezas: readonly PiezaCatalogo[]): ClaseTravesano | undefined {
  const ventana = piezas.some(p => p.componente === '16'), puerta = piezas.some(p => p.componente === '17M')
  return ventana && puerta ? 'mixta' : puerta ? 'P' : ventana ? 'V' : undefined
}

const nodo = (fila: FilaNodoCatalogo): NodoCatalogo => ({
  id: fila.idItem,
  tipo: fila.tipo,
  padre: fila.contenidoEn ?? -1,
  division: fila.idTravesano ?? 0,
  posicion: fila.posicionHueco ?? 0,
  travesano: fila.tipoTravesano ?? '',
  invisible: fila.invisible,
  hoja: fila.tipoHoja ?? 0,
  numeroHoja: fila.numeroHoja ?? 0,
  tipoCota: fila.tipoCota ?? 0,
  cota: Number(fila.cota ?? 0),
  equidistantes: fila.equidistantes ?? 0,
  marco: fila.tipoMarco ?? '',
  variantes: [],
  curva: fila.tipoCurva ?? 0,
})

const porCodigo = new Intl.Collator('es', { numeric: true })

/**
 * Plantillas dibujables del catálogo importado. Las estructuras sin árbol,
 * sin medida de diseño o con elementos aún no representables se omiten: el
 * escaparate solo ofrece lo que sabe dibujar.
 */
export function construirCatalogoDiseno(
  estructuras: readonly FilaEstructuraCatalogo[],
  nodos: readonly FilaNodoCatalogo[],
  cotas: readonly FilaCotaDiseno[] = [],
  piezas: readonly FilaPiezaDespiece[] = [],
): PlantillaDiseno[] {
  const piezasPorEstructura = new Map<string, FilaPiezaDespiece[]>()
  for (const fila of piezas) {
    const clave = fila.estructuraCodigo.trim(), lista = piezasPorEstructura.get(clave)
    if (lista) lista.push(fila)
    else piezasPorEstructura.set(clave, [fila])
  }
  const cotasPorEstructura = new Map<string, FilaCotaDiseno[]>()
  for (const fila of cotas) {
    const clave = fila.estructuraCodigo.trim()
    cotasPorEstructura.set(clave, [...(cotasPorEstructura.get(clave) ?? []), fila])
  }
  const nodosPorEstructura = new Map<string, NodoCatalogo[]>()
  for (const fila of nodos) {
    const lista = nodosPorEstructura.get(fila.estructuraCodigo) ?? []
    lista.push(nodo(fila))
    nodosPorEstructura.set(fila.estructuraCodigo, lista)
  }
  const plantillas: PlantillaDiseno[] = []
  for (const estructura of estructuras) {
    const arbol = nodosPorEstructura.get(estructura.codigo)
    if (!arbol || !estructura.familia || !estructura.disAnchoMm || !estructura.disAltoMm) continue
    const despiece = piezasPorEstructura.get(estructura.codigo.trim())
    const resultado = generarPlantillaCatalogo({
      codigo: estructura.codigo,
      descripcion: estructura.descripcion,
      familiaCodigo: estructura.familia,
      anchoMm: estructura.disAnchoMm,
      altoMm: estructura.disAltoMm,
      nodos: arbol,
      cotas: cotasPorEstructura.get(estructura.codigo.trim()) ?? [],
      claseTravesano: despiece && claseDeTravesano(despiece),
    })
    if (resultado.estado !== 'dibujable') continue
    const { plantilla } = resultado
    plantillas.push(despiece && !disenoReproduceCatalogo(plantilla, despiece) ? { ...plantilla, disenoEspecifico: false } : plantilla)
  }
  return plantillas.sort((a, b) => porCodigo.compare(a.codigo, b.codigo))
}

/**
 * Códigos con medida de diseño que el generador aún no dibuja. No son
 * plantillas: el operador puede elegirlos y el motor los valora por despiece.
 */
export function estructurasSinDibujoDeCatalogo(
  estructuras: readonly FilaEstructuraCatalogo[],
  nodos: readonly FilaNodoCatalogo[],
  cotas: readonly FilaCotaDiseno[] = [],
): { codigo: string; descripcion: string; anchoMm: number; altoMm: number }[] {
  const dibujables = new Set(construirCatalogoDiseno(estructuras, nodos, cotas).map((p) => p.codigo))
  return estructuras
    .filter((estructura) => estructura.familia && estructura.disAnchoMm && estructura.disAltoMm
      && !dibujables.has(estructura.codigo))
    .map((estructura) => ({
      codigo: estructura.codigo,
      descripcion: estructura.descripcion,
      anchoMm: estructura.disAnchoMm!,
      altoMm: estructura.disAltoMm!,
    }))
    .sort((a, b) => porCodigo.compare(a.codigo, b.codigo))
}
