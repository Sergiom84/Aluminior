/**
 * Vocabulario visual verificado contra Estructuras/EstructurasDiseño.
 *
 * Los códigos son identificadores opacos. Cada composición se declara a partir
 * de filas observadas; nunca se intenta descifrar la forma leyendo el código.
 */
export type AperturaVisual =
  | 'fijo'
  | 'abatible-izquierda'
  | 'abatible-derecha'
  | 'oscilobatiente-izquierda'
  | 'oscilobatiente-derecha'
  /** Hoja deslizante. El catálogo no dice hacia dónde corre cada hoja. */
  | 'corredera'

export type EjeDivision = 'horizontal' | 'vertical'

export type ClaseSeparador = 'travesano' | 'division-invisible' | 'union'

export interface BarrotilloVisual {
  readonly horizontales: number
  readonly verticales: number
}

/** Cristal de una hoja partido por travesaños horizontales, de arriba abajo. */
export interface ParticionHojaVisual {
  readonly id: string
  readonly cristales: readonly { readonly id: string; readonly barrotillo?: BarrotilloVisual }[]
  /** Distancia física al travesaño desde un borde de la hoja; sin ella los cristales son iguales. */
  readonly cota?: { readonly desde: 'inicio' | 'fin'; readonly mm: number }
}

export interface HuecoVisual {
  tipo: 'hueco'
  id: string
  apertura: AperturaVisual
  /** Por defecto, toda hoja móvil conserva manilla y un fijo no la tiene. */
  manilla?: boolean
  /** `TipoHoja` del catálogo cuando la apertura no lo dice: las hojas de puerta se dibujan como las de ventana. */
  tipoHoja?: number
  /** Barrotillo interior del cristal (`BI` en Diseño V3). */
  barrotillo?: BarrotilloVisual
  particion?: ParticionHojaVisual
}

export interface HijoVisual {
  proporcion: number
  nodo: NodoVisual
}

export interface DivisionVisual {
  tipo: 'division'
  id: string
  eje: EjeDivision
  separador: ClaseSeparador
  hijos: readonly HijoVisual[]
  /** Distancia física al eje del travesaño; solo divisiones de dos huecos. `simbolo`: cota de línea que la gobierna (catálogo). `fija`: medida del catálogo que ninguna cota de línea cambia. */
  cotaFija?: { desde: 'inicio' | 'fin'; mm: number; simbolo?: string; fija?: true }
}

export type NodoVisual = HuecoVisual | DivisionVisual

export type FamiliaVisual =
  | 'FIJOS'
  | 'OSCILOBATIENTES'
  | 'VENTANAS ABATIBLES'
  | 'COMBINACIONES'
  /** Generada desde el árbol de diseño del catálogo importado. */
  | 'CATALOGO'
  | 'VENTANAS CORREDERAS'
  | 'PUERTAS CORREDERAS'

export interface PlantillaDiseno {
  codigo: string
  descripcion: string
  familia: FamiliaVisual
  /** Familia real de Productor; independiente de la etiqueta visual histórica. */
  familiaCodigo?: string
  anchoMm: number
  altoMm: number
  composicion: NodoVisual
  /** `TipoMarco` cuando no es el de ventana (`NOR`): `PTA` en puertas, `3C`, `VEN`… */
  marco?: string
  /** `TravVP` de sus travesaños (`P` de puerta) cuando no es el que corresponde a su marco. */
  claseTravesano?: ClaseTravesano
  /** `false`: su diseño sembrado no reproduce el despiece de catálogo, así que no se ofrece editarlo. */
  disenoEspecifico?: boolean
  /** Lleva cotas fijas de catálogo: hay líneas guardadas con `sinDibujo` de cuando aún no se dibujaba. */
  antesSinDibujo?: true
}

/** Travesaño de ventana, de puerta, o estructura que mezcla los dos. */
export type ClaseTravesano = 'V' | 'P' | 'mixta'

export interface UnionVisual {
  codigo: string
  descripcion: string
  grosorMm: number
  /** Valor guardado en Productor. 4 = esquinero sin separación. 1–3 siguen como hipótesis del CHM. */
  unionTipo?: 0 | 1 | 2 | 3 | 4
  l1Mm?: number
  l2Mm?: number
  seriesEspecificas?: boolean
  series?: readonly string[]
  /** Nombre de fichero, nunca una ruta de Productor. */
  imagen?: string | null
  deUsuario?: boolean
}

export interface RectVisual { x: number; y: number; ancho: number; alto: number }

export interface HuecoColocado extends RectVisual {
  tipo: 'hueco'
  id: string
  apertura: AperturaVisual
  manilla: boolean
  barrotillo?: BarrotilloVisual
  /** `corte`: posición del travesaño a cota fija, de 0 (arriba) a 1. */
  particion?: ParticionHojaVisual & { readonly corte?: number }
}

export interface SeparadorColocado extends RectVisual {
  tipo: 'separador'
  id: string
  eje: EjeDivision
  clase: ClaseSeparador
}

export type ElementoColocado = HuecoColocado | SeparadorColocado
