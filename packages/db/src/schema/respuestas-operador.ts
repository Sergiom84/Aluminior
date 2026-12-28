import { sql } from 'drizzle-orm'
import { boolean, check, integer, pgTable, text, timestamp, unique, uuid } from 'drizzle-orm/pg-core'
import { presupuestos } from './comercial.ts'

/**
 * Respuesta del operador a «¿Ha salido bien?», una por presupuesto. Guarda
 * número y revisión para que el texto se entienda aunque el documento se borre.
 */
export const respuestasOperador = pgTable('respuestas_operador', {
  id: uuid('id').primaryKey().defaultRandom(),
  presupuestoId: uuid('presupuesto_id').references(() => presupuestos.id, { onDelete: 'set null' }),
  numero: integer('numero').notNull(),
  revision: integer('revision').notNull(),
  correcto: boolean('correcto').notNull(),
  problema: text('problema'),
  solucion: text('solucion'),
  creadoEn: timestamp('creado_en', { withTimezone: true }).notNull().defaultNow(),
  creadoPor: text('creado_por'),
}, (t) => ({
  presupuestoUnico: unique('respuestas_operador_presupuesto_uq').on(t.presupuestoId),
  problemaSiFalla: check('respuestas_operador_problema_check', sql`${t.correcto} or ${t.problema} is not null`),
})).enableRLS()
