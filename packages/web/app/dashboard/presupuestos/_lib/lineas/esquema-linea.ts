import { z } from 'zod'
import { compararDecimal, signoDecimal, type Decimal } from '@aluminior/core/precios'
import { campoCargos } from '../cargos-adicionales/esquema.ts'

/**
 * Validación de entrada del alta de línea.
 *
 * Rango Y escala de cada número se validan contra la columna que lo va a
 * guardar. PostgreSQL redondea en silencio lo que sobra de escala: `0,001` en
 * `numeric(10,2)` se convierte en `0,00`, y una cantidad tecleada acabaría
 * siendo cero. Aquí eso es un error de campo, no un redondeo invisible.
 *
 * Los topes son TÉCNICOS, no comerciales. El tope comercial de horas sigue
 * abierto: PLAN.md, anexo T.67.
 */

/** `numeric(12,2)` de los ajustes manuales obsoletos del cerramiento. */
export const MAXIMO_NUMERIC_12_2 = 9_999_999_999.99
/** `numeric(10,2)` de `lineas.cantidad`. */
export const MAXIMO_NUMERIC_10_2 = 99_999_999.99
/** `numeric(6,2)` de `lineas_mano_obra.horas`. Tope técnico, no comercial. */
export const MAXIMO_HORAS: Decimal = '9999.99'
/** Tope técnico histórico de dimensiones; no ampliamos el rango al admitir fracciones. */
export const MAXIMO_INT4 = 2_147_483_647
/** Escala de las columnas numéricas que teclea el operador. */
export const DECIMALES = 2

/** Dígitos con punto decimal. Sin signo, sin exponente, sin separador de miles. */
const FORMA_DECIMAL = /^\d+(\.\d+)?$/

interface OpcionesDecimal {
  /** Tope de la columna, como texto decimal. */
  maximo: Decimal
  /** Valor cuando el campo llega vacío, como texto decimal. */
  porDefecto: Decimal
  /** true = debe ser mayor que cero; false = admite cero. */
  mayorQueCero?: boolean
}

/**
 * Número tecleado por el operador, validado y devuelto como TEXTO.
 *
 * Contar decimales sobre el texto evita el falso negativo de comprobar
 * múltiplos de 0,01 en coma flotante: `1.15 % 0.01` no es 0 en IEEE-754.
 *
 * La coma decimal se rechaza en vez de traducirse: `1,500` es 1,5 para quien
 * usa coma decimal y 1500 para quien usa coma de millar, y adivinar cuál de
 * los dos es cambiaría el importe del presupuesto. Los campos son
 * `input type="number"`, que siempre envía punto.
 *
 * El rango se comprueba con `compararDecimal`, no con `Number(texto) > maximo`:
 * convertir para comparar volvería a meter la coma flotante justo en la
 * frontera de la que se quiere proteger el importe.
 */
function decimalTecleado(etiqueta: string, opciones: OpcionesDecimal) {
  return z.preprocess(
    (valor) => {
      const texto = valor === undefined || valor === null ? '' : String(valor).trim()
      return texto === '' ? opciones.porDefecto : texto
    },
    z.string()
      .superRefine((texto, ctx) => {
        const error = (message: string) =>
          ctx.addIssue({ code: 'custom', message: `${etiqueta}: ${message}` })
        if (texto.startsWith('-')) return error('no admite negativos')
        if (texto.includes(',')) return error('usa punto decimal')
        if (!FORMA_DECIMAL.test(texto)) return error('indica un número')
        const decimales = texto.split('.')[1]?.length ?? 0
        if (decimales > DECIMALES) return error(`máximo ${DECIMALES} decimales`)
        if (opciones.mayorQueCero && signoDecimal(texto) <= 0) {
          return error('debe ser mayor que cero')
        }
        if (compararDecimal(texto, opciones.maximo) > 0) return error('fuera de rango')
      }),
  )
}

/**
 * Horas de mano de obra ADICIONAL tecleadas por el operador.
 *
 * Son horas, no euros. Medido en T.67.1 contra el original y confirmado por el
 * titular: `1,5` es una hora y media, y el sistema la valora como 90 minutos.
 * Dos decimales porque el histórico los tiene (§13 de `SPEC-MANO-DE-OBRA.md`).
 *
 * **Devuelve el TEXTO validado, no un `number`.** Es la mitad de la garantía
 * decimal: el otro extremo la impone `@aluminior/core/precios`, que no acepta
 * `number`. Un `.transform(Number)` aquí corrompería el valor antes de que
 * llegara a valorarse, y la garantía sería falsa aunque el núcleo fuese exacto.
 *
 * Cero es válido y significa «no hay mano de obra adicional»: no genera fila.
 * Negativos no: en Productor estas horas se SUMAN. Un ajuste a la baja no va
 * por aquí; los descuentos tienen sus propias columnas.
 */
const horasManoObra = (etiqueta: string) =>
  decimalTecleado(etiqueta, { maximo: MAXIMO_HORAS, porDefecto: '0' })

export const esquemaLinea = z.object({
  /** Identidad de alta; se conserva al reintentar y se renueva tras éxito. */
  solicitudId: z.string().uuid().optional(),
  presupuestoId: z.string().uuid(),
  tipo: z.enum(['ARTICULO', 'ESTRUCTURA', 'CERRAMIENTO']),
  codigo: z.string().trim().min(1, 'Elige un artículo o una estructura'),
  conceptoVarios: z.string().trim().max(2000).optional(),
  referencia: z.string().trim().max(60, 'Ubicación: máximo 60 caracteres').optional().transform((v) => v || null),
  /** Serie de perfiles. Prerrequisito del tipo ESTRUCTURA: sin ella no hay
   * artículos reales, y sin artículos reales no hay precio. */
  serieCodigo: z.string().trim().optional().transform((v) => v || null),
  /** Vidrio del acristalamiento (familia 050, facturable por m²). Opcional:
   * sin él, el cristal queda "sin valorar". */
  vidrioCodigo: z.string().trim().optional().transform((v) => v || null),
  opcionAcristalamiento: z.coerce.number().int().min(1).max(5).default(1),
  varianteAcristalamiento: z.enum(['1', '2']).default('2'),
  /** Unidades del documento. Es el `Cdad` del original, distinto del `Metraje`
   * (la cantidad facturable en ML o m², que calcula el sistema). Se acepta la
   * escala de la columna; si el flujo debe admitir o no fracciones de unidad,
   * ver anexo T.67. */
  cantidad: decimalTecleado('Cantidad', {
    maximo: String(MAXIMO_NUMERIC_10_2), porDefecto: '1', mayorQueCero: true,
  }).transform(Number),
  precioUnitarioManual: decimalTecleado('Precio manual', {
    maximo: String(MAXIMO_NUMERIC_10_2), porDefecto: '0',
  }).optional().transform((v) => (!v || signoDecimal(v) === 0 ? null : v)).optional(),
  /**
   * Cargo `VARIOS` de una mosquitera. No tiene tarifa única: 0,85 € es el PVP
   * de catálogo y 50 € lo teclea el operador. Vacío no añade nada.
   */
  cargoVarios: decimalTecleado('Cargo VARIOS', {
    maximo: String(MAXIMO_NUMERIC_10_2), porDefecto: '0',
  }).optional().transform((v) => (!v || signoDecimal(v) === 0 ? null : v)).optional(),
  /** Tabla `Cargos Adic.` de la persiana o mosquitera suelta, en JSON. */
  cargosAdicionales: campoCargos.optional(),
  anchoMm: z.coerce.number().min(0).max(MAXIMO_INT4).optional(),
  altoMm: z.coerce.number().min(0).max(MAXIMO_INT4).optional(),
  acabadoCodigo: z.string().trim().optional().transform((v) => v || null),
  /** Vacío: se deduce. Si el operador lo elige, ese código manda. */
  acabadoAccesoriosCodigo: z.string().trim().max(20).optional().transform((v) => v || null).optional(),
  configuracionCerramiento: z.string().trim().optional().transform((v) => v || null),
  /**
   * Mano de obra adicional, en HORAS. Sustituyen a `ajusteFabricacion` y
   * `ajusteColocacion`, que estaban en euros por un error de unidad (T.67.1).
   * Se conservan como texto: ver `horasManoObra`.
   */
  horasFabricacion: horasManoObra('Fabricación'),
  horasColocacion: horasManoObra('Colocación'),
  /** Precio/hora manual de colocación (€/h). Vacío usa el catálogo `MOCOL`. */
  precioHoraColocacion: decimalTecleado('Precio colocación', {
    maximo: String(MAXIMO_NUMERIC_10_2), porDefecto: '0',
  }).optional().transform((v) => (!v || signoDecimal(v) === 0 ? null : v)).optional(),
})

export type EntradaLinea = z.infer<typeof esquemaLinea>

// El cero de una nota de Productor es explícito. Nunca convertir una tarifa
// ausente en cero ni relajar el esquema de edición de piezas ordinarias.
export const esquemaAltaLinea = esquemaLinea.extend({
  cantidad: decimalTecleado('Cantidad', {
    maximo: String(MAXIMO_NUMERIC_10_2), porDefecto: '1',
  }).transform(Number),
}).superRefine((d, ctx) => {
  const varios = d.tipo === 'ARTICULO' && d.codigo === 'VARIOS'
  if (d.conceptoVarios && !varios)
    ctx.addIssue({ code: 'custom', path: ['conceptoVarios'], message: 'El concepto libre solo se admite en VARIOS' })
  if (d.precioUnitarioManual && (d.cargoVarios || d.cargosAdicionales?.length))
    ctx.addIssue({ code: 'custom', path: ['precioUnitarioManual'], message: 'El PVP manual sustituye a los cargos: quita uno de los dos' })
  if (d.cantidad !== 0) return
  if (!varios || !d.conceptoVarios || d.precioUnitarioManual || d.cargoVarios || d.anchoMm || d.altoMm)
    ctx.addIssue({ code: 'custom', path: ['cantidad'], message: varios
      ? 'Cantidad cero solo para VARIOS con texto, sin medidas ni precio' : 'Cantidad: debe ser mayor que cero' })
})
