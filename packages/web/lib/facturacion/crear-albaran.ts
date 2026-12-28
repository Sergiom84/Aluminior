import { asc, eq } from 'drizzle-orm'
import { schema } from '@aluminior/db'
import { notaPedido } from '@aluminior/core/facturacion'
import { motivoAnticipoAjeno } from './anticipo-familia.ts'
import { copiarCobros } from './cobros.ts'
import { bloquearPresupuesto, copiarPresupuesto, marcarAceptado } from './copia-presupuesto.ts'
import { documentoSiguiente } from './documento-siguiente.ts'
import { reservarNumero } from './numeracion.ts'
import { fechaVisible, rechazo, type Db, type ResultadoEmision } from './tipos.ts'
import { esquemaAlbaran, esquemaAlbaranDePedido } from './validar.ts'

const SIN_NUMEROS = 'No quedan números de albarán en el ejercicio'

/** Albarán con el presupuesto completo, sin pedido. El presupuesto queda aceptado y deja de ser editable. */
export async function crearAlbaran(db: Db, entrada: unknown, usuario: string): Promise<ResultadoEmision> {
  const validada = esquemaAlbaran.safeParse(entrada)
  if (!validada.success) return rechazo(validada.error.issues[0]!.message)
  const { presupuestoId, fecha } = validada.data

  return db.transaction(async tx => {
    const p = await bloquearPresupuesto(tx, presupuestoId)
    if (!p || p.creadoPor !== usuario) return rechazo('El presupuesto no existe')
    const previo = await documentoSiguiente(tx, p.id)
    if (previo) return rechazo(`El presupuesto ya tiene el ${previo.nombre} ${previo.numero}`)

    const copia = await copiarPresupuesto(tx, p, 'albarán')
    if (!copia.ok) return copia
    const { numero } = await reservarNumero(tx, 'albaran', p.serie, fecha)
    if (numero === null) return rechazo(SIN_NUMEROS)
    const [albaran] = await tx.insert(schema.albaranes).values({ ...copia.cabecera, numero, fecha, creadoPor: usuario })
      .returning({ id: schema.albaranes.id })
    await tx.insert(schema.albaranesLineas).values(copia.lineas.map(l => ({ ...l, albaranId: albaran!.id })))
    await copiarCobros(tx, { tipo: 'presupuesto', id: p.id }, { tipo: 'albaran', id: albaran!.id }, usuario)
    await marcarAceptado(tx, p)
    return { ok: true, id: albaran!.id, numero }
  })
}

/** Albarán con el pedido completo: copia del pedido, no del presupuesto, con la nota del pedido delante. */
export async function crearAlbaranDePedido(db: Db, entrada: unknown, usuario: string): Promise<ResultadoEmision> {
  const validada = esquemaAlbaranDePedido.safeParse(entrada)
  if (!validada.success) return rechazo(validada.error.issues[0]!.message)
  const { pedidoId, fecha } = validada.data

  return db.transaction(async tx => {
    const [pedido] = await tx.select().from(schema.pedidos).where(eq(schema.pedidos.id, pedidoId)).for('update')
    if (!pedido || pedido.creadoPor !== usuario) return rechazo('El pedido no existe')
    const [previo] = await tx.select({ numero: schema.albaranes.numero }).from(schema.albaranes)
      .where(eq(schema.albaranes.pedidoId, pedido.id)).limit(1)
    if (previo) return rechazo(`El pedido ya tiene el albarán ${previo.numero}`)
    if (fecha < pedido.fecha) {
      return rechazo(`El albarán no puede ser anterior al pedido (${fechaVisible(pedido.fecha)})`)
    }

    const ajeno = await motivoAnticipoAjeno(tx, pedido.presupuestoId)
    if (ajeno) return rechazo(ajeno)

    const { numero } = await reservarNumero(tx, 'albaran', pedido.serie, fecha)
    if (numero === null) return rechazo(SIN_NUMEROS)
    const { id: _id, numero: _numero, fecha: _fecha, creadoEn: _creadoEn, creadoPor: _creadoPor, ...cabecera } = pedido
    const [albaran] = await tx.insert(schema.albaranes)
      .values({ ...cabecera, pedidoId: pedido.id, numero, fecha, creadoPor: usuario }).returning({ id: schema.albaranes.id })
    const lineas = await tx.select().from(schema.pedidosLineas)
      .where(eq(schema.pedidosLineas.pedidoId, pedido.id)).orderBy(asc(schema.pedidosLineas.orden))
    await tx.insert(schema.albaranesLineas).values([
      { albaranId: albaran!.id, orden: 1, tipo: 'NOTA' as const, cantidad: '0', precioUnitario: '0', total: '0',
        descripcion: notaPedido(pedido) },
      ...lineas.map(({ id, pedidoId: _pedido, orden, ...linea }) =>
        ({ ...linea, orden: orden + 1, albaranId: albaran!.id, lineaPedidoId: id })),
    ])
    await copiarCobros(tx, { tipo: 'pedido', id: pedido.id }, { tipo: 'albaran', id: albaran!.id }, usuario)
    return { ok: true, id: albaran!.id, numero }
  })
}
