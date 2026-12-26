/** El operador pone precio a un artículo suelto o a sus cargos. Todo o nada: PVP, línea y totales. */
import { and, eq } from 'drizzle-orm'
import { schema, type Db } from '@aluminior/db'
import { clavePrecio, type PrecioManual } from '@aluminior/core/precios'
import { escribirPrecio, precioConCargos } from '../articulos/edicion/cargos.ts'
import { actualizarArticulo } from '../articulos/edicion/editar.ts'
import { aEntrada, leerCargos } from '../cargos-adicionales/index.ts'
import type { ResultadoEdicionCerramiento } from '../cerramientos/editar-cerramiento.ts'
import { conPresupuestoBloqueado } from '../lineas/con-presupuesto-bloqueado.ts'
import { admitePrecio, pendienteArticulo } from './articulo-suelto.ts'
import { piezasPara } from './tipos.ts'

const fallo = (mensaje: string): ResultadoEdicionCerramiento => ({ ok: false, errores: {}, mensaje })
const dosDecimales = (precio: number) => Math.abs(precio * 100 - Math.round(precio * 100)) < 1e-6

export async function aplicarPreciosArticulo(db: Pick<Db, 'transaction'>, e: {
  presupuestoId: string; lineaId: string; destino: 'OBRA' | 'TARIFA'; precios: readonly PrecioManual[]
}): Promise<ResultadoEdicionCerramiento> {
  return conPresupuestoBloqueado(db, e.presupuestoId, async (tx, cabecera): Promise<ResultadoEdicionCerramiento> => {
    if (cabecera.estado !== 'PENDIENTE') return fallo('Sólo se puede editar un presupuesto pendiente')
    const [linea] = await tx.select().from(schema.lineas).where(and(
      eq(schema.lineas.id, e.lineaId), eq(schema.lineas.presupuestoId, e.presupuestoId))).limit(1)
    if (!linea || !admitePrecio(linea, cabecera)) return fallo('La línea ya no está pendiente de precio')
    const datos = { cantidad: Number(linea.cantidad), referencia: linea.referencia }

    const actual = await precioConCargos(tx, linea, cabecera.tarifa)
    if (!actual.ok) return fallo(actual.error)
    const pendiente = pendienteArticulo(linea, actual)
    // Otro presupuesto pudo dar de alta el PVP con el diálogo abierto: manda el que ya existe.
    if (!pendiente) return e.destino === 'TARIFA' ? terminar(await escribirPrecio(tx, linea, actual, datos))
      : fallo(`La tarifa ${cabecera.tarifa} ya tiene ese precio: usa Revalorar artículo en la línea`)

    const piezas = new Map(piezasPara(pendiente, e.destino).map(p => [clavePrecio(p.articulo, p.acabado), p]))
    if (!piezas.size) return fallo('A esta línea no le falta un precio de tarifa: solo admite precio en este presupuesto')
    const pedidos = e.precios.map(p => ({ precio: p.precio, unidad: p.unidad, pieza: piezas.get(clavePrecio(p.articulo, p.acabado)) }))
    if (pedidos.some(p => !p.pieza || p.pieza.unidadCatalogo !== p.unidad))
      return fallo('Lo pendiente de precio ha cambiado: vuelve a abrir el aviso')

    if (e.destino === 'TARIFA') {
      await tx.insert(schema.articulosPvp).values(pedidos.map(({ pieza, precio }) => ({ articuloCodigo: pieza!.articulo,
        acabadoCodigo: pieza!.acabado, tarifa: cabecera.tarifa, precio: precio.toFixed(4), deUsuario: true }))).onConflictDoNothing()
      const nueva = await precioConCargos(tx, linea, cabecera.tarifa)
      return nueva.ok ? terminar(await escribirPrecio(tx, linea, nueva, datos)) : fallo(nueva.error)
    }
    if (pendiente.suelto!.pvpManual) {
      const { precio } = pedidos[0]!
      if (!dosDecimales(precio)) return fallo('El PVP manual admite 2 decimales como máximo')
      return terminar(await actualizarArticulo(tx, { presupuestoId: e.presupuestoId, lineaId: e.lineaId,
        cantidad: linea.cantidad, referencia: linea.referencia ?? '', revalorar: 'manual', precioUnitarioManual: precio.toFixed(2) }))
    }
    const puestos = new Map(pedidos.map(p => [clavePrecio(p.pieza!.articulo, p.pieza!.acabado), p.precio]))
    const cargos = (await leerCargos(tx, [linea.id])).map(aEntrada).map(cargo => {
      const precio = cargo.precio === null ? puestos.get(clavePrecio(cargo.articuloCodigo, cargo.acabadoCodigo ?? 'UNI')) : undefined
      return precio === undefined ? cargo : { ...cargo, precio: precio.toFixed(4), respetarPrecio: true }
    })
    const nueva = await precioConCargos(tx, linea, cabecera.tarifa, cargos)
    return nueva.ok ? terminar(await escribirPrecio(tx, linea, nueva, datos)) : fallo(nueva.error)
  })
}

function terminar(r: { ok: boolean; mensaje: string }): ResultadoEdicionCerramiento {
  return r.ok ? { ok: true, aviso: r.mensaje } : fallo(r.mensaje)
}
