import { asc, eq } from 'drizzle-orm'
import { schema } from '@aluminior/db'
import { notaPresupuesto, prepararCopiaPresupuesto } from '@aluminior/core/facturacion'
import { copiarCobros } from './cobros.ts'
import { codigoCerramiento } from './codigo-linea.ts'
import { reservarNumero } from './numeracion.ts'
import { copiaCliente, rechazo, type Db, type ResultadoEmision, type Tx } from './tipos.ts'
import { esquemaAlbaran } from './validar.ts'

async function leerDestinatario(tx: Tx, p: typeof schema.presupuestos.$inferSelect) {
  if (p.clienteCodigo) {
    const [cliente] = await tx.select().from(schema.clientes)
      .where(eq(schema.clientes.codigo, p.clienteCodigo)).limit(1)
    if (cliente) return copiaCliente(cliente)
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

/** Albarán con el presupuesto completo. El presupuesto queda aceptado y deja de ser editable. */
export async function crearAlbaran(db: Db, entrada: unknown, usuario: string): Promise<ResultadoEmision> {
  const validada = esquemaAlbaran.safeParse(entrada)
  if (!validada.success) return rechazo(validada.error.issues[0]!.message)
  const { presupuestoId, fecha } = validada.data

  return db.transaction(async tx => {
    // Mismo bloqueo que los editores de líneas: nadie cambia el presupuesto mientras se copia.
    const [p] = await tx.select().from(schema.presupuestos)
      .where(eq(schema.presupuestos.id, presupuestoId)).for('update')
    if (!p) return rechazo('El presupuesto no existe')
    const [previo] = await tx.select({ numero: schema.albaranes.numero }).from(schema.albaranes)
      .where(eq(schema.albaranes.presupuestoId, p.id)).limit(1)
    if (previo) return rechazo(`El presupuesto ya tiene el albarán ${previo.numero}`)

    const filas = (await leerLineas(tx, p.id)).map(({ linea, configuracion, estructura }) => ({ ...linea,
      codigo: linea.articuloCodigo ?? estructura ?? (linea.tipo === 'CERRAMIENTO' ? codigoCerramiento(configuracion) : null) }))
    const copia = prepararCopiaPresupuesto(p, filas)
    if (!copia.ok) return copia

    const destinatario = await leerDestinatario(tx, p)
    const { numero } = await reservarNumero(tx, 'albaran', p.serie, fecha)
    if (numero === null) return rechazo('No quedan números de albarán en el ejercicio')
    const [albaran] = await tx.insert(schema.albaranes).values({ presupuestoId: p.id, serie: p.serie, numero, fecha,
      ...destinatario, obra: p.obraTexto, tarifa: p.tarifa, formaPago: p.formaPago, ...copia.importes,
      creadoPor: usuario }).returning({ id: schema.albaranes.id })

    await tx.insert(schema.albaranesLineas).values([
      { albaranId: albaran!.id, orden: 1, tipo: 'NOTA' as const, cantidad: '0', precioUnitario: '0', total: '0',
        descripcion: notaPresupuesto({ ...p, obra: p.obraTexto }) },
      ...copia.lineas.map((l, i) => ({ albaranId: albaran!.id, lineaPresupuestoId: l.id, orden: i + 2,
        tipo: l.tipo as 'ARTICULO' | 'ESTRUCTURA' | 'CERRAMIENTO', codigo: l.codigo, referencia: l.referencia,
        descripcion: l.descripcion, anchoMm: l.anchoMm, altoMm: l.altoMm, cantidad: l.cantidad,
        precioUnitario: l.precioUnitario, descuento: l.descuento, descuento2: l.descuento2, total: l.total,
        pvpManual: l.pvpManual })),
    ])
    await copiarCobros(tx, { tipo: 'presupuesto', id: p.id }, { tipo: 'albaran', id: albaran!.id }, usuario)
    if (p.estado === 'PENDIENTE') {
      await tx.update(schema.presupuestos).set({ estado: 'ACEPTADO' }).where(eq(schema.presupuestos.id, p.id))
    }
    return { ok: true, id: albaran!.id, numero }
  })
}
