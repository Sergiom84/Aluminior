/** Reparto visual del cristal de una hoja partido por travesaños horizontales. */
import type { BarrotilloVisual, HuecoColocado, ParticionHojaVisual, RectVisual } from './tipos.ts'

/** Alto de cada cristal de arriba abajo, o `null` si la cota no cabe en la hoja. */
export function altosParticionHoja(particion: ParticionHojaVisual, alto: number): number[] | null {
  const { cota, cristales } = particion
  if (cristales.length < 2) return null
  if (!cota) return cristales.map(() => alto / cristales.length)
  if (cristales.length !== 2 || !(cota.mm > 0) || !(cota.mm < alto)) return null
  return cota.desde === 'inicio' ? [cota.mm, alto - cota.mm] : [alto - cota.mm, cota.mm]
}

export interface SuperficieHojaVisual {
  readonly cristales: readonly { readonly id: string; readonly rect: RectVisual; readonly barrotillo?: BarrotilloVisual }[]
  readonly travesanos: readonly (RectVisual & { readonly id: string })[]
}

/** Cristales y travesaños de un hueco dentro de su rectángulo de cristal, en unidades de dibujo. */
export function superficieHojaVisual(
  vidrio: RectVisual, hueco: Pick<HuecoColocado, 'id' | 'barrotillo' | 'particion'>, grosor: number,
): SuperficieHojaVisual {
  const p = hueco.particion
  if (!p) return { cristales: [{ id: hueco.id, rect: vidrio, ...(hueco.barrotillo ? { barrotillo: hueco.barrotillo } : {}) }], travesanos: [] }
  const n = p.cristales.length
  const ejes = Array.from({ length: n - 1 }, (_, i) => vidrio.y + vidrio.alto * (p.corte ?? (i + 1) / n))
  const limites = [vidrio.y, ...ejes, vidrio.y + vidrio.alto]
  const minimo = Math.min(...limites.slice(1).map((y, i) => y - limites[i]!))
  const trazo = Math.max(0, Math.min(grosor, minimo))
  return {
    cristales: p.cristales.map((c, i) => {
      const y = limites[i]! + (i === 0 ? 0 : trazo / 2), fin = limites[i + 1]! - (i === n - 1 ? 0 : trazo / 2)
      return { ...c, rect: { x: vidrio.x, y, ancho: vidrio.ancho, alto: Math.max(0, fin - y) } }
    }),
    travesanos: ejes.map((y, i) => ({ id: `${p.id}-${i + 1}`, x: vidrio.x, y: y - trazo / 2, ancho: vidrio.ancho, alto: trazo })),
  }
}
