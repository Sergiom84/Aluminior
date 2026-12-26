/**
 * Cobros a cuenta y vencimientos de factura (T3, entregas F2 y F3).
 *
 * Contrato: docs/paridad/CONTRATO-FACTURAS-2026-12-23.md, apartado 11. Al pasar
 * un documento al siguiente, sus apuntes se COPIAN y cada copia recuerda de cuál
 * viene. «Recibido a cuenta» es siempre la suma de los apuntes del documento.
 */
import { sql } from 'drizzle-orm'
import {
  check, date, index, integer, numeric, pgTable, text, timestamp, unique, uuid, type AnyPgColumn,
} from 'drizzle-orm/pg-core'
import { presupuestos } from './comercial.ts'
import { albaranes, facturas, pedidos } from './facturacion.ts'

export const cobrosACuenta = pgTable('cobros_a_cuenta', {
  id: uuid('id').primaryKey().defaultRandom(),
  presupuestoId: uuid('presupuesto_id').references(() => presupuestos.id, { onDelete: 'restrict' }),
  pedidoId: uuid('pedido_id').references(() => pedidos.id, { onDelete: 'restrict' }),
  albaranId: uuid('albaran_id').references(() => albaranes.id, { onDelete: 'restrict' }),
  facturaId: uuid('factura_id').references(() => facturas.id, { onDelete: 'restrict' }),
  fecha: date('fecha').notNull(),
  importe: numeric('importe', { precision: 14, scale: 2 }).notNull(),
  /** Apunte del que se copió. Null en el original. */
  origenId: uuid('origen_id').references((): AnyPgColumn => cobrosACuenta.id, { onDelete: 'restrict' }),
  creadoEn: timestamp('creado_en', { withTimezone: true }).notNull().defaultNow(),
  creadoPor: text('creado_por'),
}, (t) => ({
  copiaUnica: unique('cobros_a_cuenta_origen_uq').on(t.origenId),
  presupuestoIdx: index('cobros_a_cuenta_presupuesto_idx').on(t.presupuestoId),
  pedidoIdx: index('cobros_a_cuenta_pedido_idx').on(t.pedidoId),
  albaranIdx: index('cobros_a_cuenta_albaran_idx').on(t.albaranId),
  facturaIdx: index('cobros_a_cuenta_factura_idx').on(t.facturaId),
  unDocumento: check('cobros_a_cuenta_documento_check',
    sql`num_nonnulls(${t.presupuestoId}, ${t.pedidoId}, ${t.albaranId}, ${t.facturaId}) = 1`),
  importePositivo: check('cobros_a_cuenta_importe_check', sql`${t.importe} > 0`),
})).enableRLS()

/** El importe puede ser 0 o negativo: Productor admite cobrar un céntimo de más. */
export const facturasVencimientos = pgTable('facturas_vencimientos', {
  id: uuid('id').primaryKey().defaultRandom(),
  facturaId: uuid('factura_id').notNull().references(() => facturas.id, { onDelete: 'cascade' }),
  orden: integer('orden').notNull(),
  fecha: date('fecha').notNull(),
  importe: numeric('importe', { precision: 14, scale: 2 }).notNull(),
}, (t) => ({
  ordenUnico: unique('facturas_vencimientos_orden_uq').on(t.facturaId, t.orden),
})).enableRLS()
