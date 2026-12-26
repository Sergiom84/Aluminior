import { z } from 'zod'
import { MAXIMO_CARGOS } from '@aluminior/core/estructuras'
import { compararDecimal } from '@aluminior/core/precios'

/** Un cargo tal como lo teclea el operador. Los números viajan como texto, con punto decimal. */
export interface CargoEntrada {
  articuloCodigo: string
  acabadoCodigo: string | null
  cantidad: string
  anchoMm: string | null
  /** `Alto (mm)` en pantalla, como en Productor; `Largo` en sus tablas. */
  largoMm: string | null
  /** Solo cuenta con `respetarPrecio`; sin él manda la tarifa. */
  precio: string | null
  respetarPrecio: boolean
}

function decimal(etiqueta: string, decimales: number, maximo: string) {
  const forma = new RegExp(`^\\d+(\\.\\d{1,${decimales}})?$`)
  return z.string().trim()
    .refine(v => v === '' || forma.test(v), `${etiqueta}: indica un número positivo con ${decimales} decimales como máximo`)
    .refine(v => !forma.test(v) || compararDecimal(v, maximo) <= 0, `${etiqueta}: fuera de rango`)
}
const vacioEsNulo = (v: string | null | undefined) => v || null

const esquemaCargo = z.object({
  articuloCodigo: z.string().trim().min(1, 'Indica el artículo del cargo').max(40),
  acabadoCodigo: z.string().trim().max(20).nullish().transform(vacioEsNulo),
  // CHM 5.3.1.3.2.2: sin cantidad, el programa pone 0.
  cantidad: decimal('Cdad.', 2, '99999.99').transform(v => v || '0'),
  anchoMm: decimal('Ancho', 2, '99999999.99').nullish().transform(vacioEsNulo),
  largoMm: decimal('Alto', 2, '99999999.99').nullish().transform(vacioEsNulo),
  precio: decimal('Precio', 4, '99999999.9999').nullish().transform(vacioEsNulo),
  respetarPrecio: z.boolean(),
}).strict().refine(c => !c.respetarPrecio || c.precio !== null,
  { message: 'Respetar PVP necesita un precio', path: ['precio'] })

export const listaCargos = z.array(esquemaCargo).max(MAXIMO_CARGOS, `Máximo ${MAXIMO_CARGOS} cargos por línea`)

/** Un mensaje por fallo, con el número de fila que ve el operador. */
export const mensajesCargos = (error: z.ZodError) => error.issues.map(fallo =>
  `${typeof fallo.path[0] === 'number' ? `Cargo ${fallo.path[0] + 1}. ` : ''}${fallo.message}`)

/** Campo oculto del formulario. Ausente = no se han tocado los cargos; `[]` = quitarlos todos. */
export const campoCargos = z.string().optional().transform((texto, ctx): CargoEntrada[] | undefined => {
  if (texto === undefined || texto === '') return undefined
  let datos: unknown
  try { datos = JSON.parse(texto) } catch { datos = null }
  const leido = listaCargos.safeParse(datos)
  if (leido.success) return leido.data
  for (const message of mensajesCargos(leido.error)) ctx.addIssue({ code: 'custom', message })
  return z.NEVER
})
