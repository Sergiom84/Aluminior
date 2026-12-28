/** Factura del anticipo (F4): factura un cobro a cuenta desde el documento donde se apuntó. */
import { eq } from 'drizzle-orm'
import { schema } from '@aluminior/db'
import {
  CODIGO_ANTICIPO, importesAnticipo, motivoAnticipoIncompatible, textoAnticipo, type OrigenAnticipo,
} from '@aluminior/core/facturacion'
import { motivoAnticipoAjeno, motivoRevisionEnMarcha, presupuestoDe } from './anticipo-familia.ts'
import { anticiposDe, clienteDeCadena, facturasConCopia } from './cadena-cobros.ts'
import { bloquear, guardarVencimiento, type DocumentoCobro } from './cobros.ts'
import { documentoDe } from './propiedad.ts'
import { reservarNumeroFactura } from './numeracion.ts'
import { copiaCliente, rechazo, type Db, type ResultadoEmision, type Tx } from './tipos.ts'
import { esquemaAnticipo } from './validar.ts'

const { cobrosACuenta: cobros, facturas, facturasLineas, presupuestos, pedidos, albaranes } = schema

function documentoDelCobro(c: typeof cobros.$inferSelect): DocumentoCobro | null {
  if (c.presupuestoId) return { tipo: 'presupuesto', id: c.presupuestoId }
  if (c.pedidoId) return { tipo: 'pedido', id: c.pedidoId }
  return c.albaranId ? { tipo: 'albaran', id: c.albaranId } : null
}

/** Cabecera del documento del cobro, con los nombres comunes a los tres. */
async function leerOrigen(tx: Tx, { tipo, id }: DocumentoCobro) {
  if (tipo === 'presupuesto') {
    const [p] = await tx.select().from(presupuestos).where(eq(presupuestos.id, id))
    if (!p) return null
    return { nombre: 'Presupuesto' as OrigenAnticipo, serie: p.serie, numero: p.numero, fecha: p.fecha,
      obra: p.obraTexto, tarifa: p.tarifa, formaPago: p.formaPago, descuentoPorc: p.descuento,
      tipoIva: p.tipoIva, baseImponible: p.baseImponible,
      cerrado: p.estado === 'RECHAZADO' || p.estado === 'ANULADO' ? `El presupuesto está ${p.estado}` : null }
  }
  const tabla = tipo === 'pedido' ? pedidos : albaranes
  const [d] = await tx.select().from(tabla).where(eq(tabla.id, id))
  if (!d) return null
  return { nombre: (tipo === 'pedido' ? 'Pedido' : 'Albarán') as OrigenAnticipo, serie: d.serie, numero: d.numero,
    fecha: d.fecha, obra: d.obra, tarifa: d.tarifa, formaPago: d.formaPago, descuentoPorc: d.descuentoPorc,
    tipoIva: d.tipoIva, baseImponible: d.baseImponible, cerrado: null }
}

export async function facturarAnticipo(db: Db, entrada: unknown, usuario: string): Promise<ResultadoEmision> {
  const validada = esquemaAnticipo.safeParse(entrada)
  if (!validada.success) return rechazo(validada.error.issues[0]!.message)
  const { cobroId, fecha, clienteCodigo } = validada.data
  const yaNoEsta = rechazo('El cobro no existe o ya se ha eliminado')

  return db.transaction(async tx => {
    const [apunte] = await tx.select().from(cobros).where(eq(cobros.id, cobroId))
    if (!apunte) return yaNoEsta
    if (apunte.origenId) return rechazo('El anticipo se factura desde el documento donde se apuntó el cobro')
    const documento = documentoDelCobro(apunte)
    if (!documento) return rechazo('Un cobro apuntado en una factura no se puede facturar como anticipo')
    // El documento y después el apunte: el mismo orden que sigue la factura del albarán.
    await bloquear(tx, documento)
    if (!await documentoDe(tx, documento, usuario)) return yaNoEsta
    const presupuestoId = await presupuestoDe(tx, documento)
    const ajeno = await motivoAnticipoAjeno(tx, presupuestoId) ?? await motivoRevisionEnMarcha(tx, presupuestoId)
    if (ajeno) return rechazo(ajeno)
    const [cobro] = await tx.select().from(cobros).where(eq(cobros.id, cobroId)).for('update')
    if (!cobro) return yaNoEsta
    const [facturado] = await tx.select({ numero: facturas.numero }).from(facturas)
      .where(eq(facturas.cobroAnticipoId, cobro.id))
    if (facturado) return rechazo(`El cobro ya está facturado en la factura ${facturado.numero}`)
    const enFactura = (await facturasConCopia(tx, [cobro.id])).get(cobro.id)
    if (enFactura) return rechazo(`El cobro ya está en la factura ${enFactura}`)

    const origen = await leerOrigen(tx, documento)
    if (!origen) return rechazo('El documento del cobro no existe')
    if (origen.cerrado) return rechazo(origen.cerrado)
    const previos = await anticiposDe(tx, documento)
    const codigo = await clienteDeCadena(tx, documento) ?? previos[0]?.clienteCodigo ?? clienteCodigo
    if (!codigo) return rechazo('Elige un cliente con ficha para facturar')
    const [cliente] = await tx.select().from(schema.clientes).where(eq(schema.clientes.codigo, codigo)).limit(1)
    if (!cliente) return rechazo('El cliente no existe')

    const importes = importesAnticipo(cobro.importe, origen.tipoIva)
    const motivo = motivoAnticipoIncompatible(
      [...previos, { numero: 0, clienteCodigo: codigo, ...importes }], { ...origen, clienteCodigo: codigo })
    if (motivo) return rechazo(motivo)

    const reserva = await reservarNumeroFactura(tx, origen.serie, fecha)
    if (!reserva.ok) return reserva
    const { serie, obra, tarifa, formaPago } = origen
    const [factura] = await tx.insert(facturas).values({ cobroAnticipoId: cobro.id, serie, numero: reserva.numero, fecha,
      ...copiaCliente(cliente), obra, tarifa, formaPago, ...importes, creadoPor: usuario }).returning({ id: facturas.id })
    await tx.insert(facturasLineas).values({ facturaId: factura!.id, orden: 1, tipo: 'ANTICIPO', codigo: CODIGO_ANTICIPO,
      descripcion: textoAnticipo({ documento: origen.nombre, numero: origen.numero, fecha: origen.fecha, obra }),
      cantidad: '1', precioUnitario: importes.baseImponible, total: importes.baseImponible })
    await guardarVencimiento(tx, factura!.id)
    return { ok: true, id: factura!.id, numero: reserva.numero }
  })
}
