import { asc, eq } from 'drizzle-orm'
import { schema } from '@aluminior/db'
import {
  calcularImportes, CODIGO_ANTICIPO, enNegativo, motivoAnticipoIncompatible, textoAnticipo,
} from '@aluminior/core/facturacion'
import { motivoAnticipoAjeno } from './anticipo-familia.ts'
import { anticiposDe, bloquearOriginales } from './cadena-cobros.ts'
import { copiarCobros, guardarVencimiento } from './cobros.ts'
import { reservarNumeroFactura } from './numeracion.ts'
import { copiaCliente, fechaVisible, rechazo, type Db, type ResultadoEmision } from './tipos.ts'
import { esquemaFactura } from './validar.ts'

/**
 * Factura con las líneas y los importes del albarán. Los datos fiscales salen de la ficha del cliente.
 * Cada anticipo ya facturado se resta con su línea `CAC` de cantidad −1.
 */
export async function emitirFactura(db: Db, entrada: unknown, usuario: string): Promise<ResultadoEmision> {
  const validada = esquemaFactura.safeParse(entrada)
  if (!validada.success) return rechazo(validada.error.issues[0]!.message)
  const { albaranId, fecha, clienteCodigo } = validada.data

  return db.transaction(async tx => {
    const [a] = await tx.select().from(schema.albaranes).where(eq(schema.albaranes.id, albaranId)).for('update')
    if (!a || a.creadoPor !== usuario) return rechazo('El albarán no existe')
    const [previa] = await tx.select({ numero: schema.facturas.numero }).from(schema.facturas)
      .where(eq(schema.facturas.albaranId, a.id)).limit(1)
    if (previa) return rechazo(`El albarán ya está en la factura ${previa.numero}`)
    if (fecha < a.fecha) return rechazo(`La factura no puede ser anterior al albarán (${fechaVisible(a.fecha)})`)

    const codigo = a.clienteCodigo ?? clienteCodigo
    if (!codigo) return rechazo('Elige un cliente con ficha para facturar')
    const [cliente] = await tx.select().from(schema.clientes).where(eq(schema.clientes.codigo, codigo)).limit(1)
    if (!cliente) return rechazo('El cliente no existe')

    const origen = { tipo: 'albaran', id: a.id } as const
    const ajeno = await motivoAnticipoAjeno(tx, a.presupuestoId)
    if (ajeno) return rechazo(ajeno)
    await bloquearOriginales(tx, origen)
    const anticipos = await anticiposDe(tx, origen)
    const motivo = motivoAnticipoIncompatible(anticipos, { ...a, clienteCodigo: cliente.codigo })
    if (motivo) return rechazo(motivo)
    const restas = anticipos.map(an => enNegativo(an.baseImponible))

    const reserva = await reservarNumeroFactura(tx, a.serie, fecha)
    if (!reserva.ok) return reserva
    const { numero } = reserva

    const { serie, obra, tarifa, formaPago, subtotal, descuentoPorc, descuentoImporte, baseImponible,
      tipoIva, cuotaIva, total } = a
    const importes = anticipos.length ? calcularImportes([subtotal, ...restas], descuentoPorc, tipoIva)
      : { subtotal, descuentoPorc, descuentoImporte, baseImponible, tipoIva, cuotaIva, total }
    const [factura] = await tx.insert(schema.facturas).values({ albaranId: a.id, serie, numero, fecha,
      ...copiaCliente(cliente), obra, tarifa, formaPago, ...importes, creadoPor: usuario })
      .returning({ id: schema.facturas.id })
    const lineas = await tx.select().from(schema.albaranesLineas)
      .where(eq(schema.albaranesLineas.albaranId, a.id)).orderBy(asc(schema.albaranesLineas.orden))
    await tx.insert(schema.facturasLineas).values(lineas.map(
      ({ id, albaranId: _albaran, lineaPresupuestoId: _linea, lineaPedidoId: _pedido, ...linea }) =>
        ({ ...linea, facturaId: factura!.id, lineaAlbaranId: id })))
    if (anticipos.length) await tx.insert(schema.facturasLineas).values(anticipos.map((an, i) => ({
      facturaId: factura!.id, orden: lineas.at(-1)!.orden + i + 1, tipo: 'ANTICIPO' as const, codigo: CODIGO_ANTICIPO,
      descripcion: textoAnticipo({ documento: 'Factura de Venta', numero: an.numero, fecha: an.fecha, obra: an.obra }),
      cantidad: '-1', precioUnitario: an.baseImponible, total: restas[i]!, anticipoFacturaId: an.id })))
    await copiarCobros(tx, origen, { tipo: 'factura', id: factura!.id }, usuario)
    await guardarVencimiento(tx, factura!.id)
    return { ok: true, id: factura!.id, numero }
  })
}
