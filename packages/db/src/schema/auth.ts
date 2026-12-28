/**
 * Perfiles de empleados (módulo #1 de auth, PLAN.md anexo T.61).
 *
 * DÓNDE VIVE EL ROL. La identidad (email, contraseña, sesión) la gestiona
 * Supabase Auth en su esquema `auth`. Aquí, en `public`, guardamos SOLO el
 * dato de negocio que Supabase no conoce: el `rol`. Se enlaza 1:1 con
 * `auth.users(id)`.
 *
 * Por qué una tabla y no `user_metadata`: `user_metadata` es EDITABLE por el
 * propio usuario y no sirve para autorización (regla de seguridad de Supabase).
 * Desde 2026-12-28 cada usuario ve solo lo que genera (decisión del titular):
 * el propietario de cada registro vive en `propietario` (email de la sesión) y
 * las consultas filtran por él. El rol sigue sin usarse para permisos y se
 * persiste aquí para cuando haga falta, sin depender de un claim manipulable
 * ni de la frescura del JWT.
 *
 * La FK a `auth.users(id)` con ON DELETE CASCADE NO la emite drizzle-kit (no
 * gestionamos el esquema `auth`): se añade a mano en el SQL de la migración.
 */

import { pgTable, uuid, text, timestamp } from 'drizzle-orm/pg-core'

export const ROLES = ['admin', 'empleado'] as const
export type Rol = (typeof ROLES)[number]

export const perfiles = pgTable('perfiles', {
  /** Mismo id que `auth.users.id` (FK añadida en la migración). */
  id: uuid('id').primaryKey(),
  email: text('email'),
  /** Rol de negocio. Por defecto 'empleado'; NO se usa para gating todavía. */
  rol: text('rol').notNull().default('empleado'),
  creadoEn: timestamp('creado_en', { withTimezone: true }).notNull().defaultNow(),
})
