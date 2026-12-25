/**
 * Contorno exterior de la composición, en tramos rectos.
 *
 * El tapajuntas del conjunto sigue este contorno: una composición en L tiene seis
 * tramos y seis esquinas (260653 y 830 de EMP0016). Las medidas son las nominales
 * de los elementos; el hueco que deje una unión entre dos elementos se rellena.
 */
import type { RectVisual } from './diseno.ts'
import type { LadoContorno, TramoContorno } from '../despiece/linea-catalogo/tipos.ts'
import type { ConfiguracionCerramiento } from './cerramiento.ts'
import { anclajesCerramiento, posicionesCerramiento } from './composicion-cerramiento.ts'

export interface ContornoCerramiento {
  anchoMm: number
  altoMm: number
  tramos: readonly TramoContorno[]
}

/** Elementos visibles más la franja de cada unión que quede entre dos de ellos. */
function rectangulos(configuracion: ConfiguracionCerramiento): RectVisual[] {
  const posiciones = posicionesCerramiento(configuracion)
  const visibles = new Set(configuracion.modulos.filter(m => m.invisible !== true).map(m => m.id))
  const rects = [...visibles].flatMap(id => posiciones.modulos.get(id) ?? [])
  for (const [id, anclaje] of anclajesCerramiento(configuracion)) {
    const union = posiciones.uniones.get(anclaje.unionId)
    const padre = posiciones.modulos.get(anclaje.moduloId), hijo = posiciones.modulos.get(id)
    if (!union || !padre || !hijo || !visibles.has(id) || !visibles.has(anclaje.moduloId)) continue
    // La unión no sobresale del elemento más corto de los dos que une.
    rects.push(anclaje.lado === 'abajo'
      ? { ...union, ancho: Math.min(union.ancho, padre.ancho, hijo.ancho) }
      : { ...union, alto: Math.min(union.alto, padre.alto, hijo.alto) })
  }
  return rects
}

const cortes = (valores: readonly number[]) => [...new Set(valores)].sort((a, b) => a - b)

interface Lado {
  lado: LadoContorno
  /** Paso hacia fuera desde la celda rellena. */
  fuera: readonly [number, number]
  horizontal: boolean
}

const LADOS: readonly Lado[] = [
  { lado: 'superior', fuera: [0, -1], horizontal: true },
  { lado: 'derecha', fuera: [1, 0], horizontal: false },
  { lado: 'inferior', fuera: [0, 1], horizontal: true },
  { lado: 'izquierda', fuera: [-1, 0], horizontal: false },
]

export function contornoCerramiento(configuracion: ConfiguracionCerramiento): ContornoCerramiento {
  const rects = rectangulos(configuracion)
  const xs = cortes(rects.flatMap(r => [r.x, r.x + r.ancho]))
  const ys = cortes(rects.flatMap(r => [r.y, r.y + r.alto]))
  const rellenas = ys.slice(1).map((y1, j) => xs.slice(1).map((x1, i) => rects.some(r =>
    r.x <= xs[i]! && r.x + r.ancho >= x1 && r.y <= ys[j]! && r.y + r.alto >= y1)))
  const llena = (i: number, j: number) => rellenas[j]?.[i] === true

  const tramos: TramoContorno[] = []
  for (const { lado, fuera: [dx, dy], horizontal } of LADOS) {
    const filas = horizontal ? ys.length - 1 : xs.length - 1
    const celdas = horizontal ? xs.length - 1 : ys.length - 1
    const marcas = horizontal ? xs : ys
    for (let fila = 0; fila < filas; fila++) {
      const celda = (k: number) => horizontal ? [k, fila] as const : [fila, k] as const
      const borde = (k: number) => {
        const [i, j] = celda(k)
        return llena(i, j) && !llena(i + dx, j + dy)
      }
      for (let inicio = 0; inicio < celdas; inicio++) {
        if (!borde(inicio)) continue
        let final = inicio
        while (borde(final + 1)) final++
        // Esquina entrante: el contorno gira hacia fuera porque hay relleno en diagonal.
        const esquina = (k: number): 1 | -1 => {
          const [i, j] = celda(k)
          return llena(i + dx, j + dy) ? -1 : 1
        }
        tramos.push({ lado, largoMm: marcas[final + 1]! - marcas[inicio]!,
          esquinas: [esquina(inicio - 1), esquina(final + 1)] })
        inicio = final
      }
    }
  }
  return {
    anchoMm: xs.length ? xs.at(-1)! - xs[0]! : 0,
    altoMm: ys.length ? ys.at(-1)! - ys[0]! : 0,
    tramos,
  }
}
