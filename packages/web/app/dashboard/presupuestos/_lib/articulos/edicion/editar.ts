import { and, eq } from 'drizzle-orm'
import { schema, type Db } from '@aluminior/db'
import { conPresupuestoBloqueado } from '../../lineas/con-presupuesto-bloqueado'
import { actualizarTotales } from '../../totales'
import { esquemaEdicionArticulo } from './esquema'
import { prepararCantidadArticulo } from './importes'
import { valorarArticulo } from '../valorar-articulo'
import { reemplazarCargos } from '../../cargos-adicionales'
import { editarCargos, precioConCargos } from './cargos'

export async function actualizarArticulo(db: Pick<Db, 'transaction'>, entrada: unknown) {
  const p = esquemaEdicionArticulo.safeParse(entrada)
  if (!p.success) return { ok: false as const, errores: p.error.flatten().fieldErrors,
    mensaje: 'Revisa los campos del artículo' }
  const d = p.data
  return conPresupuestoBloqueado(db, d.presupuestoId, async (tx, cabecera) => {
    if (cabecera.estado !== 'PENDIENTE') return { ok: false as const, errores: {},
      mensaje: 'Sólo se puede editar un presupuesto pendiente' }
    const [linea] = await tx.select().from(schema.lineas).where(and(eq(schema.lineas.id, d.lineaId),
      eq(schema.lineas.presupuestoId, d.presupuestoId), eq(schema.lineas.tipo, 'ARTICULO'))).limit(1)
    if (!linea) return { ok: false as const, errores: {}, mensaje: 'La línea no pertenece al presupuesto o no es un artículo' }
    if (d.revalorar) {
      const codigo = linea.articuloCodigo
      const manual = d.revalorar === 'manual'
      if (!codigo || linea.valoracionCompleta ||
        linea.precioUnitario !== null || linea.total !== null || !prepararCantidadArticulo(linea, d.cantidad).ok ||
        [cabecera.descuentoPp, cabecera.recargoEquivalencia, cabecera.retencion].some(v => v !== null && Number(v) !== 0)) {
        return { ok: false as const, errores: {}, mensaje: 'La línea no admite revalorar su importe' }
      }
      if ((manual && (!d.precioUnitarioManual || d.cargosAdicionales?.length)) || (!manual && d.precioUnitarioManual))
        return { ok: false as const, errores: {}, mensaje: 'Indica el precio manual completo o revalora con la tarifa y su cargo' }
      let precio = d.precioUnitarioManual!
      if (manual) {
        const valoracion = await valorarArticulo(tx, { codigo, tarifa: cabecera.tarifa,
          acabadoCodigo: linea.acabadoArticuloCodigo, anchoMm: linea.anchoMm, altoMm: linea.altoMm })
        if (!valoracion.ok) return { ok: false as const, errores: {}, mensaje: valoracion.error }
        // El PVP manual sustituye a los cargos: no pueden quedar guardados como si sumaran.
        await reemplazarCargos(tx, linea.id, [])
      } else {
        const valorada = await precioConCargos(tx, linea, cabecera.tarifa, d.cargosAdicionales)
        if (!valorada.ok) return { ok: false as const, errores: {}, mensaje: valorada.error }
        if (valorada.precio === null) return { ok: false as const, errores: {}, mensaje: valorada.aviso ?? 'Importe pendiente' }
        precio = valorada.precio
        await reemplazarCargos(tx, linea.id, valorada.filas)
      }
      const total = Math.round(Number(precio) * d.cantidad * 100) / 100
      if (!Number.isFinite(total) || total < 0 || total > 999_999_999_999.99)
        return { ok: false as const, errores: {}, mensaje: 'El importe de la línea está fuera de rango' }
      await tx.update(schema.lineas).set({ precioUnitario: precio, total: String(total), cantidad: String(d.cantidad),
        referencia: d.referencia, valoracionCompleta: true, pvpManual: manual, avisoValoracion: null }).where(eq(schema.lineas.id, linea.id))
      await actualizarTotales(tx, d.presupuestoId)
      return { ok: true as const, mensaje: 'Artículo revalorado' }
    }
    if (d.cargosAdicionales) return editarCargos(tx, linea, cabecera, { ...d, cargos: d.cargosAdicionales })
    if (d.precioUnitarioManual) return { ok: false as const, errores: {}, mensaje: 'El precio sólo se admite al revalorar una línea pendiente' }
    if (Number(linea.cantidad) === d.cantidad) {
      await tx.update(schema.lineas).set({ referencia: d.referencia }).where(eq(schema.lineas.id, linea.id))
    } else {
      if ([cabecera.descuento, cabecera.descuentoPp, cabecera.recargoEquivalencia, cabecera.retencion]
        .some(valor => valor !== null && Number(valor) !== 0)) {
        return { ok: false as const, errores: {}, mensaje: 'Este presupuesto histórico sólo admite editar la ubicación del artículo' }
      }
      const importes = prepararCantidadArticulo(linea, d.cantidad)
      if (!importes.ok) return { ...importes, errores: { cantidad: [importes.mensaje] } }
      await tx.update(schema.lineas).set({ cantidad: String(d.cantidad), referencia: d.referencia,
        total: importes.total }).where(eq(schema.lineas.id, linea.id))
      await actualizarTotales(tx, d.presupuestoId)
    }
    return { ok: true as const, mensaje: 'Artículo actualizado' }
  })
}
