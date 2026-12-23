import { asc, desc, eq } from 'drizzle-orm'
import { schema, type crearDb } from '@aluminior/db'

type Db = ReturnType<typeof crearDb>
const LIMITE = 100

export function listarAlbaranes(db: Db) {
  const { albaranes, facturas } = schema
  return db.select({ id: albaranes.id, serie: albaranes.serie, numero: albaranes.numero, fecha: albaranes.fecha,
    cliente: albaranes.clienteNombre, obra: albaranes.obra, total: albaranes.total,
    destinoId: facturas.id, destinoNumero: facturas.numero })
    .from(albaranes).leftJoin(facturas, eq(facturas.albaranId, albaranes.id))
    .orderBy(desc(albaranes.fecha), desc(albaranes.numero)).limit(LIMITE)
}

export function listarFacturas(db: Db) {
  const { facturas, albaranes } = schema
  return db.select({ id: facturas.id, serie: facturas.serie, numero: facturas.numero, fecha: facturas.fecha,
    cliente: facturas.clienteNombre, obra: facturas.obra, total: facturas.total,
    origenId: albaranes.id, origenNumero: albaranes.numero })
    .from(facturas).innerJoin(albaranes, eq(albaranes.id, facturas.albaranId))
    .orderBy(desc(facturas.fecha), desc(facturas.numero)).limit(LIMITE)
}

export async function albaranDePresupuesto(db: Db, presupuestoId: string) {
  const [fila] = await db.select({ id: schema.albaranes.id, serie: schema.albaranes.serie,
    numero: schema.albaranes.numero }).from(schema.albaranes)
    .where(eq(schema.albaranes.presupuestoId, presupuestoId)).limit(1)
  return fila ?? null
}

export async function leerAlbaran(db: Db, id: string) {
  const [cabecera] = await db.select().from(schema.albaranes).where(eq(schema.albaranes.id, id)).limit(1)
  if (!cabecera) return null
  const [lineas, [presupuesto], [factura], [ficha]] = await Promise.all([
    db.select().from(schema.albaranesLineas).where(eq(schema.albaranesLineas.albaranId, id))
      .orderBy(asc(schema.albaranesLineas.orden)),
    db.select({ id: schema.presupuestos.id, numero: schema.presupuestos.numero, revision: schema.presupuestos.revision })
      .from(schema.presupuestos).where(eq(schema.presupuestos.id, cabecera.presupuestoId)).limit(1),
    db.select({ id: schema.facturas.id, serie: schema.facturas.serie, numero: schema.facturas.numero })
      .from(schema.facturas).where(eq(schema.facturas.albaranId, id)).limit(1),
    cabecera.clienteCodigo ? db.select({ nif: schema.clientes.nif }).from(schema.clientes)
      .where(eq(schema.clientes.codigo, cabecera.clienteCodigo)).limit(1) : [],
  ])
  return { cabecera, lineas, presupuesto: presupuesto!, factura: factura ?? null, nifFicha: ficha?.nif ?? null }
}

export async function leerFactura(db: Db, id: string) {
  const [cabecera] = await db.select().from(schema.facturas).where(eq(schema.facturas.id, id)).limit(1)
  if (!cabecera) return null
  const [lineas, [albaran]] = await Promise.all([
    db.select().from(schema.facturasLineas).where(eq(schema.facturasLineas.facturaId, id))
      .orderBy(asc(schema.facturasLineas.orden)),
    db.select({ id: schema.albaranes.id, serie: schema.albaranes.serie, numero: schema.albaranes.numero })
      .from(schema.albaranes).where(eq(schema.albaranes.id, cabecera.albaranId)).limit(1),
  ])
  return { cabecera, lineas, albaran: albaran! }
}
