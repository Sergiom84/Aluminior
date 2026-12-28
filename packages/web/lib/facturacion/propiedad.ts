/**
 * Propiedad de los documentos de venta (decisión del titular, 2026-12-28).
 *
 * Cada usuario opera solo sobre los documentos que creó. Estas funciones
 * comparan el propietario guardado (`creado_por`) con la sesión actual; las
 * consultas y acciones de facturación las usan para no tocar documentos ajenos.
 */

import { eq } from 'drizzle-orm'
import { schema } from '@aluminior/db'
import type { DocumentoCobro } from './cobros.ts'
import type { Tx } from './tipos.ts'

type Lector = Pick<Tx, 'select'>

const TABLA = {
  presupuesto: schema.presupuestos,
  pedido: schema.pedidos,
  albaran: schema.albaranes,
  factura: schema.facturas,
} as const

/** Propietario del documento; undefined si no existe. */
export async function propietarioDe(lector: Lector, { tipo, id }: DocumentoCobro): Promise<string | null | undefined> {
  const tabla = TABLA[tipo]
  const [fila] = await lector.select({ creadoPor: tabla.creadoPor }).from(tabla).where(eq(tabla.id, id)).limit(1)
  return fila ? fila.creadoPor : undefined
}

/** `true` solo si el documento existe y lo creó `usuario`. */
export async function documentoDe(lector: Lector, documento: DocumentoCobro, usuario: string): Promise<boolean> {
  return (await propietarioDe(lector, documento)) === usuario
}
