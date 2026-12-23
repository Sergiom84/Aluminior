/**
 * Dibujo del lado superior inclinado. El reparto de huecos es el del marco recto;
 * aquí solo se calcula dónde queda la tapa sobre cada pieza, en las unidades del
 * soporte (píxeles o milímetros).
 */
import type { ModuloCerramiento } from './cerramiento.ts'
import type { RectVisual } from './diseno.ts'
import type { PuntoVisual } from './geometria-apertura.ts'
import { inclinacionDisenoPropio } from './diseno-propio/operaciones-marco.ts'

/** Cuánto baja la tapa en cada lado, como parte del alto del elemento. */
export interface TechoInclinado {
  izquierda: number
  derecha: number
}

export function techoInclinadoModulo(modulo: Pick<ModuloCerramiento, 'disenoPropio' | 'altoMm'>): TechoInclinado | null {
  const inclinacion = inclinacionDisenoPropio(modulo.disenoPropio)
  if (!inclinacion || !(modulo.altoMm > 0)) return null
  const caida = Math.min(1, inclinacion.caidaMm / modulo.altoMm)
  return inclinacion.baja === 'derecha' ? { izquierda: 0, derecha: caida } : { izquierda: caida, derecha: 0 }
}

/** Contorno de una pieza bajo la tapa; `marco` es la caja completa del elemento. */
export function contornoBajoTecho(pieza: RectVisual, marco: RectVisual, techo: TechoInclinado): readonly PuntoVisual[] {
  const fondo = pieza.y + pieza.alto
  const alto = (x: number) => Math.min(fondo, pieza.y +
    marco.alto * (techo.izquierda + (techo.derecha - techo.izquierda) * (x - marco.x) / marco.ancho))
  const derecha = pieza.x + pieza.ancho
  return [
    { x: pieza.x, y: alto(pieza.x) }, { x: derecha, y: alto(derecha) },
    { x: derecha, y: fondo }, { x: pieza.x, y: fondo },
  ]
}
