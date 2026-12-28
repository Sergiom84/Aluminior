/**
 * Propiedad de los registros por usuario (decisión del titular, 2026-12-28).
 *
 * Cada usuario ve y modifica solo lo que genera. El propietario es el email de
 * la sesión, guardado en `creado_por` (no editable por el usuario en pantalla).
 * Clientes, artículos, tarifas y catálogos siguen compartidos.
 *
 * Sin sesión (`usuario` null) no se devuelve nada: el filtro falla cerrado.
 */

import { eq, sql, type SQL } from 'drizzle-orm'
import type { PgColumn } from 'drizzle-orm/pg-core'

/** Condición SQL: solo filas cuyo propietario es `usuario`. */
export function filtroPropio(columnaPropietario: PgColumn, usuario: string | null): SQL {
  return usuario ? eq(columnaPropietario, usuario) : sql`false`
}

/** `true` si el registro existe y lo creó `usuario`. */
export function esPropio(registro: { creadoPor: string | null } | null | undefined, usuario: string | null): boolean {
  return Boolean(usuario && registro && registro.creadoPor === usuario)
}
