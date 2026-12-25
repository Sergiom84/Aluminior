/**
 * Qué filas del despiece pueden bajar el medio céntimo en Productor.
 *
 * Productor guarda el metraje en precisión simple. Al multiplicar, la fila cuyo
 * precio pasa a precisión doble conserva ese error y el medio céntimo baja si el
 * metraje quedó por debajo del decimal (1,15 × 4,30 = 4,945 → 4,94); si el precio
 * sigue en simple, siempre sube. Medido en la copia de la 0016 del 13/11/2026:
 *
 * - Bajan: el primer perfil de la estructura (el marco), juntas, herrajes, mano
 *   de obra, compactos, accesorios y uniones.
 * - Suben: los demás perfiles, el vidrio y los junquillos.
 *
 * La regla acierta 1.278 de los 1.281 empates (antes, 1.149) y 115.063 de las
 * 115.075 filas con precio. El junquillo del lado inclinado llega ya marcado.
 */
import type { FilaDespieceCatalogo } from './tipos.ts'

export function marcarMetrajeSimple(filas: readonly FilaDespieceCatalogo[], conDiseno: boolean): void {
  const marco = filas.find(f => f.origen === 'plantilla')?.articulo
  for (const f of filas) {
    if (f.origen === 'vidrio' || f.funcion === 'JUNQ') continue
    if (conDiseno && f.origen === 'plantilla' && f.articulo !== marco) continue
    f.metrajeSimple = true
  }
}
