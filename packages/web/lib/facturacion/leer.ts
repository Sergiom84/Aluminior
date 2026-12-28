import { asc, desc, eq, sql, type SQL } from 'drizzle-orm'
import type { PgColumn } from 'drizzle-orm/pg-core'
import { schema, type crearDb } from '@aluminior/db'

type Db = ReturnType<typeof crearDb>
const LIMITE = 100

/** Solo los documentos creados por `usuario`; sin sesión, ninguno. */
function delUsuario(columna: PgColumn, usuario: string | null): SQL {
  return usuario ? eq(columna, usuario) : sql`false`
}

export function listarPedidos(db: Db, usuario: string | null) {
  const { pedidos, albaranes } = schema
  return db.select({ id: pedidos.id, serie: pedidos.serie, numero: pedidos.numero, fecha: pedidos.fecha,
    cliente: pedidos.clienteNombre, obra: pedidos.obra, total: pedidos.total,
    destinoId: albaranes.id, destinoNumero: albaranes.numero })
    .from(pedidos).leftJoin(albaranes, eq(albaranes.pedidoId, pedidos.id))
    .where(delUsuario(pedidos.creadoPor, usuario))
    .orderBy(desc(pedidos.fecha), desc(pedidos.numero)).limit(LIMITE)
}

export function listarAlbaranes(db: Db, usuario: string | null) {
  const { albaranes, facturas } = schema
  return db.select({ id: albaranes.id, serie: albaranes.serie, numero: albaranes.numero, fecha: albaranes.fecha,
    cliente: albaranes.clienteNombre, obra: albaranes.obra, total: albaranes.total,
    destinoId: facturas.id, destinoNumero: facturas.numero })
    .from(albaranes).leftJoin(facturas, eq(facturas.albaranId, albaranes.id))
    .where(delUsuario(albaranes.creadoPor, usuario))
    .orderBy(desc(albaranes.fecha), desc(albaranes.numero)).limit(LIMITE)
}

export function listarFacturas(db: Db, usuario: string | null) {
  const { facturas, albaranes } = schema
  return db.select({ id: facturas.id, serie: facturas.serie, numero: facturas.numero, fecha: facturas.fecha,
    cliente: facturas.clienteNombre, obra: facturas.obra, total: facturas.total,
    origenId: albaranes.id, origenNumero: albaranes.numero })
    .from(facturas).leftJoin(albaranes, eq(albaranes.id, facturas.albaranId))
    .where(delUsuario(facturas.creadoPor, usuario))
    .orderBy(desc(facturas.fecha), desc(facturas.numero)).limit(LIMITE)
}

const identidadPresupuesto = { id: schema.presupuestos.id, numero: schema.presupuestos.numero,
  revision: schema.presupuestos.revision }

export async function leerPedido(db: Db, id: string, usuario: string | null) {
  const [cabecera] = await db.select().from(schema.pedidos).where(eq(schema.pedidos.id, id)).limit(1)
  if (!cabecera || !usuario || cabecera.creadoPor !== usuario) return null
  const [lineas, [presupuesto], [albaran]] = await Promise.all([
    db.select().from(schema.pedidosLineas).where(eq(schema.pedidosLineas.pedidoId, id))
      .orderBy(asc(schema.pedidosLineas.orden)),
    db.select(identidadPresupuesto).from(schema.presupuestos)
      .where(eq(schema.presupuestos.id, cabecera.presupuestoId)).limit(1),
    db.select({ id: schema.albaranes.id, serie: schema.albaranes.serie, numero: schema.albaranes.numero })
      .from(schema.albaranes).where(eq(schema.albaranes.pedidoId, id)).limit(1),
  ])
  return { cabecera, lineas, presupuesto: presupuesto!, albaran: albaran ?? null }
}

export async function leerAlbaran(db: Db, id: string, usuario: string | null) {
  const [cabecera] = await db.select().from(schema.albaranes).where(eq(schema.albaranes.id, id)).limit(1)
  if (!cabecera || !usuario || cabecera.creadoPor !== usuario) return null
  const [lineas, [presupuesto], [pedido], [factura], [ficha]] = await Promise.all([
    db.select().from(schema.albaranesLineas).where(eq(schema.albaranesLineas.albaranId, id))
      .orderBy(asc(schema.albaranesLineas.orden)),
    db.select(identidadPresupuesto).from(schema.presupuestos)
      .where(eq(schema.presupuestos.id, cabecera.presupuestoId)).limit(1),
    cabecera.pedidoId ? db.select({ id: schema.pedidos.id, serie: schema.pedidos.serie, numero: schema.pedidos.numero })
      .from(schema.pedidos).where(eq(schema.pedidos.id, cabecera.pedidoId)).limit(1) : [],
    db.select({ id: schema.facturas.id, serie: schema.facturas.serie, numero: schema.facturas.numero })
      .from(schema.facturas).where(eq(schema.facturas.albaranId, id)).limit(1),
    cabecera.clienteCodigo ? db.select({ nif: schema.clientes.nif }).from(schema.clientes)
      .where(eq(schema.clientes.codigo, cabecera.clienteCodigo)).limit(1) : [],
  ])
  return { cabecera, lineas, presupuesto: presupuesto!, pedido: pedido ?? null, factura: factura ?? null, nifFicha: ficha?.nif ?? null }
}

export async function leerFactura(db: Db, id: string, usuario: string | null) {
  const [cabecera] = await db.select().from(schema.facturas).where(eq(schema.facturas.id, id)).limit(1)
  if (!cabecera || !usuario || cabecera.creadoPor !== usuario) return null
  const [lineas, origen] = await Promise.all([
    db.select().from(schema.facturasLineas).where(eq(schema.facturasLineas.facturaId, id))
      .orderBy(asc(schema.facturasLineas.orden)),
    cabecera.albaranId ? leerIdentidad(db, 'albaran', cabecera.albaranId)
      : leerOrigenAnticipo(db, cabecera.cobroAnticipoId!),
  ])
  return { cabecera, lineas, origen }
}

async function leerIdentidad(db: Db, tipo: 'pedido' | 'albaran', id: string) {
  const tabla = tipo === 'pedido' ? schema.pedidos : schema.albaranes
  const [d] = await db.select({ id: tabla.id, serie: tabla.serie, numero: tabla.numero }).from(tabla)
    .where(eq(tabla.id, id)).limit(1)
  return { tipo, ...d! }
}

/** Documento en el que se apuntó el cobro que factura un anticipo. */
async function leerOrigenAnticipo(db: Db, cobroId: string) {
  const [cobro] = await db.select().from(schema.cobrosACuenta).where(eq(schema.cobrosACuenta.id, cobroId)).limit(1)
  if (cobro!.pedidoId) return leerIdentidad(db, 'pedido', cobro!.pedidoId)
  if (cobro!.albaranId) return leerIdentidad(db, 'albaran', cobro!.albaranId)
  const [p] = await db.select(identidadPresupuesto).from(schema.presupuestos)
    .where(eq(schema.presupuestos.id, cobro!.presupuestoId!)).limit(1)
  return { tipo: 'presupuesto' as const, ...p! }
}
