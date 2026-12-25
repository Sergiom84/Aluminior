/**
 * `Con factura` o `Sin factura`, elegido al `Aceptar` el presupuesto.
 * Es una anotación: no toca IVA, total ni estado.
 *
 * La tabla llega con la migración 0041; sin ella no se pregunta ni se muestra.
 */
import { eq, sql } from 'drizzle-orm'
import { schema } from '@aluminior/db'
import type { ClienteEscritura } from '../cliente-db.ts'

export interface Facturacion { disponible: boolean; conFactura: boolean | null }

export async function facturacionDisponible(cliente: ClienteEscritura): Promise<boolean> {
  const filas = await cliente.execute<{ tabla: string | null }>(
    sql`SELECT to_regclass('public.presupuestos_facturacion')::text AS tabla`)
  return Boolean(filas[0]?.tabla)
}

export async function leerFacturacion(cliente: ClienteEscritura, presupuestoId: string): Promise<Facturacion> {
  if (!await facturacionDisponible(cliente)) return { disponible: false, conFactura: null }
  const [fila] = await cliente.select({ conFactura: schema.presupuestosFacturacion.conFactura })
    .from(schema.presupuestosFacturacion)
    .where(eq(schema.presupuestosFacturacion.presupuestoId, presupuestoId)).limit(1)
  return { disponible: true, conFactura: fila?.conFactura ?? null }
}

export async function escribirFacturacion(cliente: ClienteEscritura, presupuestoId: string, conFactura: boolean) {
  await cliente.insert(schema.presupuestosFacturacion).values({ presupuestoId, conFactura })
    .onConflictDoUpdate({ target: schema.presupuestosFacturacion.presupuestoId, set: { conFactura } })
}

/** La copia o revisión arrastra la elección con el resto de la cabecera. */
export async function copiarFacturacion(cliente: ClienteEscritura, origenId: string, destinoId: string) {
  if (!await facturacionDisponible(cliente)) return
  await cliente.execute(sql`
    INSERT INTO presupuestos_facturacion (presupuesto_id, con_factura)
    SELECT ${destinoId}, con_factura FROM presupuestos_facturacion WHERE presupuesto_id = ${origenId}`)
}
