import { z } from 'zod'

const comun = {
  /** Fecha del documento, que decide el ejercicio del número. */
  fecha: z.iso.date('Fecha no válida'),
}
/** Sólo se usa si el documento de origen no tiene cliente con ficha. */
const clienteCodigo = z.string().trim().max(20).nullish().transform(v => v || null)
const presupuestoId = z.uuid('Presupuesto no válido')
export const esquemaPedido = z.object({ ...comun, presupuestoId, clienteCodigo })
export const esquemaAlbaran = z.object({ ...comun, presupuestoId })
export const esquemaAlbaranDePedido = z.object({ ...comun, pedidoId: z.uuid('Pedido no válido') })
export const esquemaFactura = z.object({
  ...comun,
  albaranId: z.uuid('Albarán no válido'),
  clienteCodigo,
})

const documento = z.object({
  tipo: z.enum(['presupuesto', 'pedido', 'albaran', 'factura'], 'Documento no válido'),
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
