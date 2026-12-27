import { asc, eq } from 'drizzle-orm'
import { schema } from '@aluminior/db'
import { motivoAnticipoIncompatible, notaPresupuesto, prepararCopiaPresupuesto } from '@aluminior/core/facturacion'
import { motivoAnticipoAjeno } from './anticipo-familia.ts'
import { anticiposDe } from './cadena-cobros.ts'
import { codigoCerramiento } from './codigo-linea.ts'
import { copiaCliente, rechazo, type Tx } from './tipos.ts'

type Presupuesto = typeof schema.presupuestos.$inferSelect

/** Mismo bloqueo que los editores de líneas: nadie cambia el presupuesto mientras se copia. */
export async function bloquearPresupuesto(tx: Tx, id: string): Promise<Presupuesto | null> {
  const [p] = await tx.select().from(schema.presupuestos).where(eq(schema.presupuestos.id, id)).for('update')
  return p ?? null
}

async function leerDestinatario(tx: Tx, p: Presupuesto, clienteCodigo: string | null) {
  const codigo = p.clienteCodigo ?? clienteCodigo
  if (codigo) {
    const [cliente] = await tx.select().from(schema.clientes).where(eq(schema.clientes.codigo, codigo)).limit(1)
    if (cliente) return copiaCliente(cliente)
    if (!p.clienteCodigo) return null
  }
  const [potencial] = p.potencialCodigo ? await tx.select({ nombre: schema.clientesPotenciales.nombre })
    .from(schema.clientesPotenciales).where(eq(schema.clientesPotenciales.codigo, p.potencialCodigo)).limit(1) : []
  return { clienteNombre: potencial?.nombre ?? p.nombreLibre ?? 'Sin destinatario' }
}

function leerLineas(tx: Tx, presupuestoId: string) {
  return tx.select({ linea: schema.lineas, configuracion: schema.lineasCerramiento.configuracion,
    estructura: schema.lineasEstructura.estructuraCodigo })
    .from(schema.lineas)
    .leftJoin(schema.lineasCerramiento, eq(schema.lineasCerramiento.lineaId, schema.lineas.id))
    .leftJoin(schema.lineasEstructura, eq(schema.lineasEstructura.lineaId, schema.lineas.id))
    .where(eq(schema.lineas.presupuestoId, presupuestoId)).orderBy(asc(schema.lineas.orden))
}

/**
 * Cabecera y líneas del presupuesto completo, listas para el pedido o el
 * albarán, con la nota de origen delante. `clienteCodigo` sólo se usa si el
 * presupuesto no tiene cliente con ficha.
 */
export async function copiarPresupuesto(
  tx: Tx, p: Presupuesto, destino: 'pedido' | 'albarán', clienteCodigo: string | null = null,
) {
  const ajeno = await motivoAnticipoAjeno(tx, p.id)
  if (ajeno) return rechazo(ajeno)
  const filas = (await leerLineas(tx, p.id)).map(({ linea, configuracion, estructura }) => ({ ...linea,
    codigo: linea.articuloCodigo ?? estructura ?? (linea.tipo === 'CERRAMIENTO' ? codigoCerramiento(configuracion) : null) }))
  const copia = prepararCopiaPresupuesto(p, filas, destino)
  if (!copia.ok) return copia
  const destinatario = await leerDestinatario(tx, p, clienteCodigo)
  if (!destinatario) return rechazo('El cliente no existe')
  // Se avisa aquí: un albarán que no cuadre con su anticipo ya no se podría facturar.
  const motivo = motivoAnticipoIncompatible(await anticiposDe(tx, { tipo: 'presupuesto', id: p.id }),
    { ...copia.importes, clienteCodigo: 'clienteCodigo' in destinatario ? destinatario.clienteCodigo : null })
  if (motivo) return rechazo(motivo)
  return { ok: true as const,
    cabecera: { presupuestoId: p.id, serie: p.serie, ...destinatario, obra: p.obraTexto, tarifa: p.tarifa,
      formaPago: p.formaPago, ...copia.importes },
    lineas: [
      { orden: 1, tipo: 'NOTA' as const, cantidad: '0', precioUnitario: '0', total: '0',
        descripcion: notaPresupuesto({ ...p, obra: p.obraTexto }) },
      ...copia.lineas.map((l, i) => ({ lineaPresupuestoId: l.id, orden: i + 2,
        tipo: l.tipo as 'ARTICULO' | 'ESTRUCTURA' | 'CERRAMIENTO', codigo: l.codigo, referencia: l.referencia,
        descripcion: l.descripcion, anchoMm: l.anchoMm, altoMm: l.altoMm, cantidad: l.cantidad,
        precioUnitario: l.precioUnitario, descuento: l.descuento, descuento2: l.descuento2, total: l.total,
        pvpManual: l.pvpManual })),
    ] }
}

/** Con pedido o albarán, el presupuesto queda aceptado y deja de ser editable. */
export async function marcarAceptado(tx: Tx, p: Presupuesto) {
  if (p.estado !== 'PENDIENTE') return
  await tx.update(schema.presupuestos).set({ estado: 'ACEPTADO' }).where(eq(schema.presupuestos.id, p.id))
}
