import { z } from 'zod'

const campos = z.object({
  clienteCodigo: z.string().trim().optional().transform(v => v || null),
  potencialCodigo: z.string().trim().optional().transform(v => v || null),
  nombreLibre: z.string().trim().max(200).optional().transform(v => v || null),
  obraTexto: z.string().trim().max(200).optional().transform(v => v || null),
  formaPago: z.string().trim().max(60).optional().transform(v => v || null),
  observaciones: z.string().trim().max(4000).optional().transform(v => v || null),
})

function destinatario(d: z.infer<typeof campos>, ctx: z.RefinementCtx) {
  if (!d.clienteCodigo && !d.potencialCodigo && !d.nombreLibre)
    ctx.addIssue({ code: 'custom', path: ['nombreLibre'], message: 'Indica cliente o al menos un nombre' })
  if (d.clienteCodigo && d.potencialCodigo)
    ctx.addIssue({ code: 'custom', path: ['clienteCodigo'], message: 'Elige cliente o potencial, no ambos' })
}

const descuentoGeneral = z.string().trim().regex(/^(?:\d{1,2}(?:\.\d{1,2})?|100(?:\.0{1,2})?)$/, 'Indica un descuento entre 0 y 100 con hasta dos decimales')

export const esquemaCabeceraAlta = campos.extend({
  descuento: descuentoGeneral.default('0'),
  tarifa: z.coerce.number().int().min(1).max(9).default(1),
}).superRefine(destinatario)

export const esquemaCabeceraEdicion = campos.extend({ presupuestoId: z.string().uuid(), descuento: descuentoGeneral.optional() })
  .strict().superRefine(destinatario)
export type EntradaCabecera = z.input<typeof esquemaCabeceraEdicion>
