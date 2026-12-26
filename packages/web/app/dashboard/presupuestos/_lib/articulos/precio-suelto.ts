/** Precio por unidad de un artículo con sus `Cargos Adic.`: el mismo cálculo en alta, edición y vista previa. */
import type { ClienteEscritura } from '../cliente-db.ts'
import { valorarCargos, type CargoEntrada, type FaltaCargo, type FilaCargo } from '../cargos-adicionales/index.ts'
import { comisionDeLineas } from '../gastos/index.ts'
import { precioLineaArticulo } from './elemento-suelto.ts'
import type { Falta } from './falta-precio.ts'
import { valorarArticulo } from './valorar-articulo.ts'

export interface EntradaPrecioSuelto {
  presupuestoId: string; tarifa: number; codigo: string; acabadoCodigo: string | null
  anchoMm: number | null; altoMm: number | null; cargos: readonly CargoEntrada[]
}

export type PrecioSuelto = { ok: false; campo: 'codigo' | 'cargosAdicionales'; error: string } | {
  ok: true
  descripcion: string
  base: string | null
  importeCargos: string | null
  /** Por unidad, con cargos y comisión. Null si falta cualquier parte: nunca un 0 falso. */
  precio: string | null
  aviso: string | null
  filas: FilaCargo[]
  /** Lo que impide el cálculo. Vacío si hay precio. */
  faltas: { base: Falta | null; cargos: FaltaCargo[] }
  /** Ausente en los artículos que no llevan comisión. */
  comisionPorc?: string | null
}

export async function precioSuelto(db: ClienteEscritura, e: EntradaPrecioSuelto): Promise<PrecioSuelto> {
  const base = await valorarArticulo(db, e)
  if (!base.ok) return { ok: false, campo: 'codigo', error: base.error }
  const cargos = await valorarCargos(db, e.tarifa, e.cargos)
  if (!cargos.ok) return { ok: false, campo: 'cargosAdicionales', error: cargos.error }
  const comision = base.conComision ? { comisionPorc: await comisionDeLineas(db, e.presupuestoId) } : {}
  return {
    ok: true, descripcion: base.descripcion, base: base.precioUnitario, importeCargos: cargos.importe,
    filas: cargos.filas, ...comision,
    faltas: { base: base.falta ?? null, cargos: cargos.importe === null ? cargos.faltas : [] },
    aviso: [base.aviso, cargos.aviso].filter(Boolean).join(' ') || null,
    precio: base.precioUnitario === null || cargos.importe === null ? null : precioLineaArticulo({
      // Sin cargos el precio conserva sus decimales de tarifa; sumar 0,00 lo redondearía.
      precio: base.precioUnitario, cargo: cargos.filas.length ? cargos.importe : null,
      comision: comision.comisionPorc ?? null }),
  }
}
