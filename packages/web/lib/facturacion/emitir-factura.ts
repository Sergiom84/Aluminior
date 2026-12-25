import { asc, eq } from 'drizzle-orm'
import { schema } from '@aluminior/db'
import { copiarCobros, guardarVencimiento } from './cobros.ts'
import { reservarNumero } from './numeracion.ts'
import { copiaCliente, rechazo, type Db, type ResultadoEmision } from './tipos.ts'
import { esquemaFactura } from './validar.ts'

const fechaVisible = (iso: string) => iso.split('-').reverse().join('/')

/** Factura con las líneas y los importes del albarán. Los datos fiscales salen de la ficha del cliente. */
export async function emitirFactura(db: Db, entrada: unknown, usuario: string): Promise<ResultadoEmision> {
  const validada = esquemaFactura.safeParse(entrada)
  if (!validada.success) return rechazo(validada.error.issues[0]!.message)
  const { albaranId, fecha, clienteCodigo } = validada.data

  return db.transaction(async tx => {
    const [a] = await tx.select().from(schema.albaranes).where(eq(schema.albaranes.id, albaranId)).for('update')
    if (!a) return rechazo('El albarán no existe')
    const [previa] = await tx.select({ numero: schema.facturas.numero }).from(schema.facturas)
      .where(eq(schema.facturas.albaranId, a.id)).limit(1)
    if (previa) return rechazo(`El albarán ya está en la factura ${previa.numero}`)
    if (fecha < a.fecha) return rechazo(`La factura no puede ser anterior al albarán (${fechaVisible(a.fecha)})`)

    const codigo = a.clienteCodigo ?? clienteCodigo
    if (!codigo) return rechazo('Elige un cliente con ficha para facturar')
    const [cliente] = await tx.select().from(schema.clientes).where(eq(schema.clientes.codigo, codigo)).limit(1)
    if (!cliente) return rechazo('El cliente no existe')

    const { numero, ultimaFecha } = await reservarNumero(tx, 'factura', a.serie, fecha)
    if (ultimaFecha && fecha < ultimaFecha) {
      return rechazo(`La última factura de la serie es del ${fechaVisible(ultimaFecha)}; la fecha no puede ser anterior`)
    }
    if (numero === null) return rechazo('No quedan números de factura en el ejercicio')

    const { serie, obra, tarifa, formaPago, subtotal, descuentoPorc, descuentoImporte, baseImponible,
      tipoIva, cuotaIva, total } = a
    const [factura] = await tx.insert(schema.facturas).values({ albaranId: a.id, serie, numero, fecha,
      ...copiaCliente(cliente), obra, tarifa, formaPago, subtotal, descuentoPorc, descuentoImporte, baseImponible,
      tipoIva, cuotaIva, total, creadoPor: usuario }).returning({ id: schema.facturas.id })
    const lineas = await tx.select().from(schema.albaranesLineas)
      .where(eq(schema.albaranesLineas.albaranId, a.id)).orderBy(asc(schema.albaranesLineas.orden))
    await tx.insert(schema.facturasLineas).values(lineas.map(
      ({ id, albaranId: _albaran, lineaPresupuestoId: _linea, ...linea }) =>
        ({ ...linea, facturaId: factura!.id, lineaAlbaranId: id })))
    await copiarCobros(tx, { tipo: 'albaran', id: a.id }, { tipo: 'factura', id: factura!.id }, usuario)
    await guardarVencimiento(tx, factura!.id)
    return { ok: true, id: factura!.id, numero }
  })
}
