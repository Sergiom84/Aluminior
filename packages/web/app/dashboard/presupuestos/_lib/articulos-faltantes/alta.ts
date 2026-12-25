/**
 * Alta de un artículo que una línea pedía y no estaba: ficha, precio en la
 * tarifa del documento (`de_usuario`, sin acabado: vale para todos) y
 * revaloración de la línea.
 */
import { and, eq } from 'drizzle-orm'
import { schema } from '@aluminior/db'
import type { UnionVisual } from '@aluminior/core/estructuras'
import type { ClienteEscritura } from '../cliente-db.ts'
import { revalorarLinea } from '../cerramientos/revalorar-linea.ts'
import type { ResultadoEdicionCerramiento } from '../cerramientos/editar-cerramiento.ts'

export interface EntradaAltaArticulo {
  presupuestoId: string
  lineaId: string
  codigo: string
  descripcion: string
  familiaCodigo: string
  tipoMetraje: 'ML' | 'M2' | 'UD'
  precio: number
  catalogoUniones?: readonly UnionVisual[]
}

const fallo = (mensaje: string): ResultadoEdicionCerramiento => ({ ok: false, errores: {}, mensaje })

export async function altaArticuloFaltante(db: ClienteEscritura, entrada: EntradaAltaArticulo): Promise<ResultadoEdicionCerramiento> {
  const codigo = entrada.codigo.trim().toUpperCase()
  const [presupuesto] = await db.select({ tarifa: schema.presupuestos.tarifa, estado: schema.presupuestos.estado })
    .from(schema.presupuestos).where(eq(schema.presupuestos.id, entrada.presupuestoId)).limit(1)
  const [linea] = await db.select({ id: schema.lineas.id }).from(schema.lineas).where(and(
    eq(schema.lineas.id, entrada.lineaId), eq(schema.lineas.presupuestoId, entrada.presupuestoId))).limit(1)
  if (!presupuesto || !linea) return fallo('La línea no pertenece al presupuesto')
  if (presupuesto.estado !== 'PENDIENTE') return fallo('Sólo se puede editar un presupuesto pendiente')
  const [existente] = await db.select({ codigo: schema.articulos.codigo }).from(schema.articulos)
    .where(eq(schema.articulos.codigo, codigo)).limit(1)
  if (existente) return fallo(`Ya existe un artículo con el código ${codigo}`)
  const [familia] = await db.select({ codigo: schema.familias.codigo }).from(schema.familias)
    .where(eq(schema.familias.codigo, entrada.familiaCodigo)).limit(1)
  if (!familia) return fallo('La familia no existe')

  await db.transaction(async (tx) => {
    await tx.insert(schema.articulos).values({ codigo, descripcion: entrada.descripcion.trim(),
      familiaCodigo: familia.codigo, tipoMetraje: entrada.tipoMetraje })
    // Sin esta fila el motor no sabe si se tarifa por tabla y deja la línea sin importe.
    await tx.insert(schema.articulosDespiece).values({ articuloCodigo: codigo, generico: false,
      dobleAcristalamiento: false, grosorAcristalar: '0', incrementosPrecio: false, precioEnTabla: false })
    await tx.insert(schema.articulosPvp).values({ articuloCodigo: codigo, acabadoCodigo: 'UNI',
      tarifa: presupuesto.tarifa, precio: entrada.precio.toFixed(4), deUsuario: true })
  })
  return revalorarLinea(db, entrada)
}
