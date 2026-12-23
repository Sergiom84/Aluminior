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
