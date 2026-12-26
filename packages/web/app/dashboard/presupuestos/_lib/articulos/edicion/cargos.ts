/** Cambio de `Cargos Adic.` en una persiana o mosquitera suelta ya guardada. */
import { eq } from 'drizzle-orm'
import { schema } from '@aluminior/db'
import type { ClienteEscritura } from '../../cliente-db'
import { aEntrada, leerCargos, reemplazarCargos, type CargoEntrada } from '../../cargos-adicionales'
import { actualizarTotales } from '../../totales'
import { eur } from '../../../../../../lib/formato-importe'
import { ELEMENTOS_SUELTOS_CON_CARGO } from '../elemento-suelto'
import { precioSuelto, type PrecioSuelto } from '../precio-suelto'
import { prepararCantidadArticulo } from './importes'

type Linea = typeof schema.lineas.$inferSelect
type Cabecera = Pick<typeof schema.presupuestos.$inferSelect, 'tarifa' | 'descuentoPp' | 'recargoEquivalencia' | 'retencion'>

/** Precio por unidad con la tarifa vigente. Sin `cargos` usa los guardados en la línea. */
export async function precioConCargos(tx: ClienteEscritura, linea: Linea, tarifa: number, cargos?: readonly CargoEntrada[]) {
  return precioSuelto(tx, { presupuestoId: linea.presupuestoId, tarifa, codigo: linea.articuloCodigo!,
    acabadoCodigo: linea.acabadoArticuloCodigo, anchoMm: linea.anchoMm, altoMm: linea.altoMm,
    cargos: cargos ?? (await leerCargos(tx, [linea.id])).map(aEntrada) })
}

const fallo = (mensaje: string, extra: { confirmar?: true } = {}) => ({ ok: false as const, errores: {}, mensaje, ...extra })

export async function editarCargos(tx: ClienteEscritura, linea: Linea, cabecera: Cabecera, d: {
  cantidad: number; referencia: string | null; cargos: readonly CargoEntrada[]; confirmarRecalculo?: 'si'
}) {
  const admitida = prepararCantidadArticulo(linea, d.cantidad)
  if (!linea.articuloCodigo || !ELEMENTOS_SUELTOS_CON_CARGO.includes(linea.articuloCodigo) || !admitida.ok ||
    [cabecera.descuentoPp, cabecera.recargoEquivalencia, cabecera.retencion].some(v => v !== null && Number(v) !== 0))
    return fallo('La línea no admite cambiar sus cargos')

  const nueva = await precioConCargos(tx, linea, cabecera.tarifa, d.cargos)
  if (!nueva.ok) return fallo(nueva.error)
  // Un importe que no sale de la tarifa y los cargos registrados puede llevar un cargo
  // antiguo, sumado sin detalle, o una tarifa anterior: no se cambia sin que lo acepten.
  if (linea.precioUnitario !== null && !d.confirmarRecalculo) {
    const actual = await precioConCargos(tx, linea, cabecera.tarifa)
    const reproducido = actual.ok ? actual.precio : null
    if (reproducido === null || Number(reproducido) !== Number(linea.precioUnitario)) return fallo(
      `El precio guardado (${eur.format(Number(linea.precioUnitario))}) no sale de la tarifa y los cargos registrados` +
      `${reproducido === null ? '' : ` (${eur.format(Number(reproducido))})`}: puede incluir un cargo antiguo o una tarifa anterior. ` +
      `Con estos cargos pasará a ${nueva.precio === null ? 'quedar sin valorar' : eur.format(Number(nueva.precio))}.`, { confirmar: true })
  }
  return escribirPrecio(tx, linea, nueva, d)
}

/** Guarda cargos, precio y total de la línea con lo calculado, y recalcula el documento. */
export async function escribirPrecio(tx: ClienteEscritura, linea: Linea, nueva: Extract<PrecioSuelto, { ok: true }>,
  d: { cantidad: number; referencia: string | null }) {
  const total = nueva.precio === null ? null : Math.round(Number(nueva.precio) * d.cantidad * 100) / 100
  if (total !== null && (!Number.isFinite(total) || total > 999_999_999_999.99))
    return fallo('El importe de la línea está fuera de rango')
  await reemplazarCargos(tx, linea.id, nueva.filas)
  await tx.update(schema.lineas).set({ precioUnitario: nueva.precio, total: total === null ? null : String(total),
    cantidad: String(d.cantidad), referencia: d.referencia, valoracionCompleta: nueva.precio !== null,
    avisoValoracion: nueva.aviso }).where(eq(schema.lineas.id, linea.id))
  await actualizarTotales(tx, linea.presupuestoId)
  return { ok: true as const, mensaje: nueva.aviso ?? 'Cargos actualizados' }
}
