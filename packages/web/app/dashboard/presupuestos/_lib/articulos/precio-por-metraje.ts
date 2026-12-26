/**
 * Precio por unidad de un artículo suelto por metro o m², con la misma regla que
 * las piezas de una ventana (`importeFila`).
 *
 * Evidencia: ensayo T10 en Productor, casos A1 a A8 (26/12/2026): mínimo, múltiplo y
 * redondeo van por pieza. El recargo por medida, en EMP0014, presupuesto 938:
 * `V4204` 2 × 1.450 × 1.857 mm a 51,84 (48,00 + 8 %), con otro igual de 1,38 m² a 48,00.
 */
import { importeFila, multiplicarDecimal, type ReglaMetraje } from '@aluminior/core/precios'

export type UnidadMedida = 'ML' | 'M2'
export const esPorMedida = (tipo: string): tipo is UnidadMedida => tipo === 'ML' || tipo === 'M2'

const positiva = (v: number | null | undefined): v is number => typeof v === 'number' && Number.isFinite(v) && v > 0

/** Medida que falta para el metraje, o null. El largo de un perfil va en `Alto`. */
export function medidaAusente(tipo: UnidadMedida, anchoMm?: number | null, altoMm?: number | null): string | null {
  if (tipo === 'ML') return positiva(altoMm) ? null : 'sin alto'
  if (positiva(anchoMm) && positiva(altoMm)) return null
  return positiva(anchoMm) ? 'sin alto' : positiva(altoMm) ? 'sin ancho' : 'sin ancho ni alto'
}

/**
 * Con cuatro decimales, metraje (2) por PVP (2) queda exacto: así `Cdad.` × precio da
 * el importe de Productor, que redondea una sola vez, al final.
 */
export function precioPorMetraje(
  e: { tipoMetraje: UnidadMedida; anchoMm: number | null; altoMm: number | null; pvp: string | null }, regla: ReglaMetraje,
): { metraje: string; precio: string | null } | { metraje: null; motivo: string } {
  const fila = importeFila({ cantidad: 1, anchoMm: e.anchoMm, largoMm: e.altoMm },
    { ...regla, tipoMetraje: e.tipoMetraje, pvp: e.pvp === null ? null : Number(e.pvp) })
  if (fila.metraje === null) return { metraje: null, motivo: fila.incidencia ?? 'sin metraje' }
  const metraje = fila.metraje.toFixed(2)
  return { metraje, precio: fila.precio === null ? null : multiplicarDecimal(metraje, String(fila.precio), 4) }
}
