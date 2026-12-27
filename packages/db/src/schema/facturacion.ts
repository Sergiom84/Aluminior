/**
 * Pedidos, albaranes y facturas de venta (T3, entregas F1, F3 y F4).
 *
 * Contrato: docs/paridad/CONTRATO-FACTURAS-2026-12-23.md. Cada documento COPIA
 * cliente, textos, medidas e importes del anterior: cambiar después el
 * presupuesto o la ficha del cliente no altera lo emitido. El dibujo y el
 * despiece no se copian; se leen de la línea del presupuesto, que deja de ser
 * editable al tener albarán. La línea añadida en el pedido no tiene dibujo: se
 * escribe a mano y por eso lleva `pvp_manual`.
 *
 * Una factura sale de un albarán o factura un cobro a cuenta (anticipo), nunca
 * de los dos. El anticipo se resta después con una línea `CAC` de cantidad −1.
 *
 * `precio_unitario` y `total` son obligatorios a propósito: una línea sin
 * valorar no puede entrar, ni convertirse en 0 €.
 */
import { sql, type SQL } from 'drizzle-orm'
import {
  boolean, check, date, doublePrecision, foreignKey, index, integer, numeric, pgTable, text, timestamp, unique, uuid,
  type AnyPgColumn,
} from 'drizzle-orm/pg-core'
import { clientes, presupuestos } from './comercial.ts'
import { lineas } from './lineas.ts'

export const TIPOS_LINEA_DOCUMENTO = ['NOTA', 'ARTICULO', 'ESTRUCTURA', 'CERRAMIENTO'] as const
export type TipoLineaDocumento = (typeof TIPOS_LINEA_DOCUMENTO)[number]
/** Sólo en facturas: el anticipo (cantidad 1) y su descuento posterior (−1). */
export type TipoLineaFactura = TipoLineaDocumento | 'ANTICIPO'

const columnasDocumento = () => ({
  id: uuid('id').primaryKey().defaultRandom(),
  serie: text('serie').notNull().default('A'),
  /** AASSSS, con contador propio por tipo de documento y serie. */
  numero: integer('numero').notNull(),
  fecha: date('fecha').notNull(),

  clienteNombre: text('cliente_nombre').notNull(),
  clienteNif: text('cliente_nif'),
  clienteDireccion: text('cliente_direccion'),
  clienteCp: text('cliente_cp'),
  clientePoblacion: text('cliente_poblacion'),
  clienteProvincia: text('cliente_provincia'),
  clientePais: text('cliente_pais'),

  obra: text('obra'),
  tarifa: integer('tarifa').notNull(),
  formaPago: text('forma_pago'),

  subtotal: numeric('subtotal', { precision: 14, scale: 2 }).notNull(),
  descuentoPorc: numeric('descuento_porc', { precision: 5, scale: 2 }).notNull().default('0'),
  descuentoImporte: numeric('descuento_importe', { precision: 14, scale: 2 }).notNull().default('0'),
  baseImponible: numeric('base_imponible', { precision: 14, scale: 2 }).notNull(),
  tipoIva: numeric('tipo_iva', { precision: 5, scale: 2 }).notNull(),
  cuotaIva: numeric('cuota_iva', { precision: 14, scale: 2 }).notNull(),
  total: numeric('total', { precision: 14, scale: 2 }).notNull(),

  creadoEn: timestamp('creado_en', { withTimezone: true }).notNull().defaultNow(),
  creadoPor: text('creado_por'),
})

const columnasLinea = () => ({
  id: uuid('id').primaryKey().defaultRandom(),
  orden: integer('orden').notNull(),
  tipo: text('tipo').$type<TipoLineaDocumento>().notNull(),
  /** Código que ve el operador: artículo, estructura o GRUPO. */
  codigo: text('codigo'),
  referencia: text('referencia'),
  descripcion: text('descripcion').notNull(),
  anchoMm: doublePrecision('ancho_mm'),
  altoMm: doublePrecision('alto_mm'),
  cantidad: numeric('cantidad', { precision: 10, scale: 2 }).notNull(),
  precioUnitario: numeric('precio_unitario', { precision: 12, scale: 4 }).notNull(),
  descuento: numeric('descuento', { precision: 5, scale: 2 }).notNull().default('0'),
  descuento2: numeric('descuento_2', { precision: 5, scale: 2 }).notNull().default('0'),
  total: numeric('total', { precision: 14, scale: 2 }).notNull(),
  pvpManual: boolean('pvp_manual').notNull().default(false),
})

type Columnas<K extends string> = Record<K, AnyPgColumn>

const numeroValido = (t: Columnas<'numero' | 'fecha'>): SQL => sql`
  ${t.numero} % 10000 > 0 AND ${t.numero} / 10000 = EXTRACT(YEAR FROM ${t.fecha})::int % 100`
const importesValidos = (
  t: Columnas<'subtotal' | 'descuentoImporte' | 'baseImponible' | 'cuotaIva' | 'total'>,
): SQL => sql`
  ${t.baseImponible} = ${t.subtotal} - ${t.descuentoImporte} AND ${t.total} = ${t.baseImponible} + ${t.cuotaIva}`
/** `aMano`: cuándo se admite una línea sin línea de origen, además de la nota. */
const lineaValida = (t: Columnas<'tipo' | 'cantidad' | 'total'>, origen: AnyPgColumn, aMano: SQL): SQL => sql`
  ${t.tipo} IN ('NOTA', 'ARTICULO', 'ESTRUCTURA', 'CERRAMIENTO')
  AND (${t.tipo} <> 'NOTA' OR (${t.cantidad} = 0 AND ${t.total} = 0))
  AND (${t.tipo} = 'NOTA' OR ${origen} IS NOT NULL OR (${aMano}))`

/** Paso opcional entre presupuesto y albarán. Un presupuesto tiene como mucho un pedido. */
export const pedidos = pgTable('pedidos', {
  ...columnasDocumento(),
  presupuestoId: uuid('presupuesto_id').notNull().references(() => presupuestos.id, { onDelete: 'restrict' }),
  clienteCodigo: text('cliente_codigo').references(() => clientes.codigo, { onDelete: 'restrict' }),
}, (t) => ({
  identidad: unique('pedidos_identidad_uq').on(t.serie, t.numero),
  origenUnico: unique('pedidos_presupuesto_uq').on(t.presupuestoId),
  /** Destino de la clave compuesta de `albaranes`. */
  parOrigen: unique('pedidos_id_presupuesto_uq').on(t.id, t.presupuestoId),
  numeroValido: check('pedidos_numero_check', numeroValido(t)),
  importesValidos: check('pedidos_importes_check', importesValidos(t)),
})).enableRLS()

export const pedidosLineas = pgTable('pedidos_lineas', {
  ...columnasLinea(),
  pedidoId: uuid('pedido_id').notNull().references(() => pedidos.id, { onDelete: 'cascade' }),
  /** Null en la nota que nombra el presupuesto y en la línea añadida en el pedido. */
  lineaPresupuestoId: uuid('linea_presupuesto_id').references(() => lineas.id, { onDelete: 'restrict' }),
}, (t) => ({
  ordenUnico: unique('pedidos_lineas_orden_uq').on(t.pedidoId, t.orden),
  origenIdx: index('pedidos_lineas_origen_idx').on(t.lineaPresupuestoId),
  lineaValida: check('pedidos_lineas_check',
    lineaValida(t, t.lineaPresupuestoId, sql`${t.tipo} = 'ARTICULO' AND ${t.pvpManual}`)),
})).enableRLS()

/** Un presupuesto tiene como mucho un albarán, que lo copia completo, directamente o por su pedido. */
export const albaranes = pgTable('albaranes', {
  ...columnasDocumento(),
  presupuestoId: uuid('presupuesto_id').notNull().references(() => presupuestos.id, { onDelete: 'restrict' }),
  /** Null si el albarán salió directamente del presupuesto. */
  pedidoId: uuid('pedido_id'),
  /** Opcional: Productor tiene albaranes sin ficha de cliente. */
  clienteCodigo: text('cliente_codigo').references(() => clientes.codigo, { onDelete: 'restrict' }),
}, (t) => ({
  identidad: unique('albaranes_identidad_uq').on(t.serie, t.numero),
  origenUnico: unique('albaranes_presupuesto_uq').on(t.presupuestoId),
  pedidoUnico: unique('albaranes_pedido_uq').on(t.pedidoId),
  /** Compuesta: el pedido y el albarán no pueden venir de presupuestos distintos. */
  pedidoOrigen: foreignKey({ name: 'albaranes_pedido_presupuesto_fk', columns: [t.pedidoId, t.presupuestoId],
    foreignColumns: [pedidos.id, pedidos.presupuestoId] }).onDelete('restrict'),
  numeroValido: check('albaranes_numero_check', numeroValido(t)),
  importesValidos: check('albaranes_importes_check', importesValidos(t)),
})).enableRLS()

export const albaranesLineas = pgTable('albaranes_lineas', {
  ...columnasLinea(),
  albaranId: uuid('albaran_id').notNull().references(() => albaranes.id, { onDelete: 'cascade' }),
  /** Null en la nota que nombra el documento de origen y en la línea añadida en el pedido. */
  lineaPresupuestoId: uuid('linea_presupuesto_id').references(() => lineas.id, { onDelete: 'restrict' }),
  /** Línea del pedido que se copió; null si no hubo pedido y en la nota que lo nombra. */
  lineaPedidoId: uuid('linea_pedido_id').references(() => pedidosLineas.id, { onDelete: 'restrict' }),
}, (t) => ({
  ordenUnico: unique('albaranes_lineas_orden_uq').on(t.albaranId, t.orden),
  origenIdx: index('albaranes_lineas_origen_idx').on(t.lineaPresupuestoId),
  pedidoIdx: index('albaranes_lineas_pedido_idx').on(t.lineaPedidoId),
  lineaValida: check('albaranes_lineas_check', lineaValida(t, t.lineaPresupuestoId,
    sql`${t.tipo} = 'ARTICULO' AND ${t.pvpManual} AND ${t.lineaPedidoId} IS NOT NULL`)),
})).enableRLS()

/**
 * Un albarán va a una sola factura, y un cobro a cuenta se factura una sola vez.
 * No hay borradores: existir es estar emitida.
 */
export const facturas = pgTable('facturas', {
  ...columnasDocumento(),
  albaranId: uuid('albaran_id').references(() => albaranes.id, { onDelete: 'restrict' }),
  /**
   * Apunte original que factura esta factura de anticipo. Su clave ajena está sólo en la
   * migración 0044: declararla aquí crearía un ciclo con `cobros.ts`.
   */
  cobroAnticipoId: uuid('cobro_anticipo_id'),
  clienteCodigo: text('cliente_codigo').notNull().references(() => clientes.codigo, { onDelete: 'restrict' }),
}, (t) => ({
  identidad: unique('facturas_identidad_uq').on(t.serie, t.numero),
  origenUnico: unique('facturas_albaran_uq').on(t.albaranId),
  anticipoUnico: unique('facturas_cobro_anticipo_uq').on(t.cobroAnticipoId),
  clienteIdx: index('facturas_cliente_idx').on(t.clienteCodigo),
  unOrigen: check('facturas_origen_check', sql`num_nonnulls(${t.albaranId}, ${t.cobroAnticipoId}) = 1`),
  numeroValido: check('facturas_numero_check', numeroValido(t)),
  importesValidos: check('facturas_importes_check', importesValidos(t)),
})).enableRLS()

export const facturasLineas = pgTable('facturas_lineas', {
  ...columnasLinea(),
  tipo: text('tipo').$type<TipoLineaFactura>().notNull(),
  facturaId: uuid('factura_id').notNull().references(() => facturas.id, { onDelete: 'cascade' }),
  lineaAlbaranId: uuid('linea_albaran_id').references(() => albaranesLineas.id, { onDelete: 'restrict' }),
  /** Factura del anticipo que se resta. Sólo en la línea `CAC` de cantidad −1. */
  anticipoFacturaId: uuid('anticipo_factura_id').references((): AnyPgColumn => facturas.id, { onDelete: 'restrict' }),
}, (t) => ({
  ordenUnico: unique('facturas_lineas_orden_uq').on(t.facturaId, t.orden),
  anticipoUnico: unique('facturas_lineas_anticipo_uq').on(t.anticipoFacturaId),
  origenIdx: index('facturas_lineas_origen_idx').on(t.lineaAlbaranId),
  lineaValida: check('facturas_lineas_check', sql`
    ${t.tipo} IN ('NOTA', 'ARTICULO', 'ESTRUCTURA', 'CERRAMIENTO', 'ANTICIPO')
    AND (${t.tipo} <> 'NOTA' OR (${t.cantidad} = 0 AND ${t.total} = 0))
    AND (${t.tipo} IN ('NOTA', 'ANTICIPO') OR ${t.lineaAlbaranId} IS NOT NULL)
    AND (${t.tipo} = 'ANTICIPO' OR ${t.anticipoFacturaId} IS NULL)
    AND (${t.tipo} <> 'ANTICIPO' OR (${t.codigo} IS NOT DISTINCT FROM 'CAC' AND ${t.lineaAlbaranId} IS NULL
      AND ${t.cantidad} IN (1, -1) AND (${t.cantidad} = -1) = (${t.anticipoFacturaId} IS NOT NULL)))`),
})).enableRLS()
