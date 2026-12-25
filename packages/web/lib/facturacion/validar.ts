import { z } from 'zod'

const comun = {
  /** Fecha del documento, que decide el ejercicio del número. */
  fecha: z.iso.date('Fecha no válida'),
}
export const esquemaAlbaran = z.object({ ...comun, presupuestoId: z.uuid('Presupuesto no válido') })
export const esquemaFactura = z.object({
  ...comun,
  albaranId: z.uuid('Albarán no válido'),
  /** Sólo se usa si el albarán no tiene cliente con ficha. */
  clienteCodigo: z.string().trim().max(20).nullish().transform(v => v || null),
})

const documento = z.object({
  tipo: z.enum(['presupuesto', 'albaran', 'factura'], 'Documento no válido'),
  id: z.uuid('Documento no válido'),
})
export const esquemaCobro = z.object({
  ...comun,
  documento,
  /** Sin separador de millar: «1.500» sería ambiguo y se rechaza. */
  importe: z.string('Importe no válido').trim()
    .regex(/^\d{1,12}([.,]\d{1,2})?$/, 'Importe no válido: escribe, por ejemplo, 1500,25')
    .transform(v => v.replace(',', '.'))
    .refine(v => Number(v) > 0, 'El importe tiene que ser mayor que 0'),
})
export const esquemaEliminarCobro = z.object({ documento, cobroId: z.uuid('Cobro no válido') })
