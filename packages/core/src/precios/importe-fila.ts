/**
 * Importe de una fila de despiece tal como lo guarda Productor.
 *
 * Contrastado con las 21.195 hijas valoradas de las facturas 2026 (fase-7/06):
 * - UD: metraje = cantidad (100 %).
 * - ML: metraje = cantidad × metros de la pieza redondeados a 2 decimales
 *   (99,6 %; las diferencias eran barrotillos de diseño). Con múltiplo de largo
 *   (`MetrajeMultiploLargo`, cm) cada pieza sube antes a su múltiplo: barrotillo
 *   `BI` de 5 cm, 15 filas de 4 presupuestos de 2026 (3 × 784 mm = 2,40 m;
 *   1 × 220 mm = 0,25 m). El mínimo por metro sigue sin contrastar.
 * - M2: cada lado al múltiplo en cm hacia arriba, superficie a 2 decimales,
 *   mínimo, y porcentaje de `ArticulosIncrPrecio`: MET por metraje unitario,
 *   MED por el lado mayor (96,2 %). El porcentaje se aplica al PVP, redondeado
 *   a céntimos, y no al metraje: EMP0016, 82/84 filas M2 con incremento
 *   (215,33 + 40 % = 301,46 × 6,05 m2), ninguna con el metraje incrementado.
 * El importe se redondea a céntimos por fila. Sin PVP no hay importe.
 *
 * `valorarDespiece` agrega por artículo antes de redondear y conserva su uso;
 * esta función reproduce la fila del documento de Productor.
 */

export interface IncrementoPrecio {
  tipo: 'MET' | 'MED'
  desde: number
  hasta: number
  porcentaje: number
}

export interface ArticuloTarifado {
  tipoMetraje: string
  pvp: number | null
  multiploLargoCm: number
  multiploAnchoCm: number
  minimo: number
  incrementos: readonly IncrementoPrecio[]
  /**
   * `pvp` es null porque el artículo está en el catálogo y la tarifa no tiene
   * ninguna fila para su acabado (ni genérica). Productor valora esa pieza a 0:
   * EMP0016, 48.336 de 48.359 piezas en ese caso (las 23 restantes, artículo
   * `104`). Ausente o false: el null tiene otra causa (ambiguo, precio por tabla)
   * y sigue bloqueando.
   */
  sinFilaPvp?: boolean
}

/** Lo que la ficha del artículo aporta al metraje, sin su precio. */
export type ReglaMetraje = Pick<ArticuloTarifado, 'multiploLargoCm' | 'multiploAnchoCm' | 'minimo' | 'incrementos'>

export interface FilaValorable {
  cantidad: number
  largoMm: number | null
  anchoMm: number | null
  /** El metraje se guarda en precisión simple; ver `importeMetrajeSimple`. */
  metrajeSimple?: true
  /**
   * ML sin redondear los metros a centímetros: tapajuntas del conjunto, que
   * Productor guarda con el largo exacto (0,5755 m en 260653; 2,265 m en 801).
   */
  metrajeExacto?: true
}

export interface ImporteFila {
  metraje: number | null
  /** Precio unitario efectivo: PVP con el incremento por medida, si lo hay. */
  precio: number | null
  importe: number | null
  incidencia: string | null
}

export const redondearCentimos = (x: number) => Math.round((x + Math.sign(x) * 1e-9) * 100) / 100

/**
 * Importe de una fila cuyo metraje guarda Productor en precisión simple: el medio
 * céntimo baja si ese metraje queda por debajo del decimal (1,90 × 2,55 = 4,845 → 4,84)
 * y sube si no. Qué filas lo cumplen: `despiece/linea-catalogo/metraje-simple.ts`.
 */
export function importeMetrajeSimple(metraje: number, precio: number): number {
  const importe = metraje * precio
  return Math.fround(metraje) < metraje ? Math.round((importe - 1e-9) * 100) / 100 : redondearCentimos(importe)
}
const alMultiplo = (mm: number, cm: number) => cm > 0 ? Math.ceil(mm / (cm * 10) - 1e-9) * cm * 10 : mm

/**
 * En superficie el lado pasa antes a milímetros enteros y el medio baja: con múltiplo
 * de 6 cm, 420,4, 540,1 y 780,5 no saltan de tramo; 900,7 y 361 sí. EMP0016 (copia del
 * 13/11/2026): los 42 vidrios con un lado a 1 mm o menos por encima del múltiplo.
 */
const ladoAlMultiplo = (mm: number, cm: number) => cm > 0 ? alMultiplo(Math.ceil(mm - 0.5 - 1e-6), cm) : mm

function metrajeSuperficie(fila: FilaValorable, a: ArticuloTarifado): { metraje: number; porcentaje: number } {
  const l = ladoAlMultiplo(fila.largoMm!, a.multiploLargoCm)
  const w = ladoAlMultiplo(fila.anchoMm!, a.multiploAnchoCm)
  let m = redondearCentimos(l * w / 1e6)
  if (a.minimo > 0 && m < a.minimo) m = a.minimo
  const ladoMayor = Math.max(fila.largoMm!, fila.anchoMm!)
  let porcentaje = 0
  for (const i of a.incrementos) {
    const valor = i.tipo === 'MET' ? m : ladoMayor
    if (valor >= i.desde && valor <= i.hasta) porcentaje += i.porcentaje
  }
  return { metraje: m, porcentaje }
}

export function importeFila(fila: FilaValorable, articulo: ArticuloTarifado | null): ImporteFila {
  if (!articulo) return { metraje: null, precio: null, importe: null, incidencia: 'artículo ausente del catálogo' }
  let metraje: number, porcentaje = 0
  switch (articulo.tipoMetraje) {
    case 'UD':
      metraje = fila.cantidad
      break
    case 'ML':
      if (fila.largoMm === null || !(fila.largoMm > 0)) return { metraje: null, precio: null, importe: null, incidencia: 'sin largo' }
      if (articulo.minimo > 0) return { metraje: null, precio: null, importe: null, incidencia: 'mínimo por metro sin contrastar' }
      const metros = alMultiplo(fila.largoMm, articulo.multiploLargoCm) / 1000
      metraje = fila.metrajeExacto
        ? Math.round(fila.cantidad * metros * 1e6) / 1e6
        : redondearCentimos(fila.cantidad * redondearCentimos(metros))
      break
    case 'M2': {
      if (fila.largoMm === null || fila.anchoMm === null || !(fila.largoMm > 0) || !(fila.anchoMm > 0)) {
        return { metraje: null, precio: null, importe: null, incidencia: 'sin superficie' }
      }
      const superficie = metrajeSuperficie(fila, articulo)
      metraje = fila.cantidad * superficie.metraje
      porcentaje = superficie.porcentaje
      break
    }
    default:
      return { metraje: null, precio: null, importe: null, incidencia: `tipo de metraje ${articulo.tipoMetraje} sin contrastar` }
  }
  if (articulo.pvp === null) return { metraje, precio: null, importe: null, incidencia: 'sin PVP en la tarifa' }
  const precio = porcentaje ? redondearCentimos(articulo.pvp * (1 + porcentaje / 100)) : articulo.pvp
  return { metraje, precio, importe: fila.metrajeSimple ? importeMetrajeSimple(metraje, precio) : redondearCentimos(precio * metraje), incidencia: null }
}
