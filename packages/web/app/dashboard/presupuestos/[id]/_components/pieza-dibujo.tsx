import React, { type SVGProps } from 'react'
import { contornoBajoTecho, type RectVisual, type TechoInclinado } from '@aluminior/core/estructuras'

/** Caja del elemento y su tapa inclinada, en las unidades del dibujo; `null` en un elemento recto. */
export type BajoTecho = { marco: RectVisual; techo: TechoInclinado } | null

/** Rectángulo de una pieza o, bajo una tapa inclinada, su contorno recortado. */
export function PiezaDibujo({ rect, tapa, ...atributos }: {
  rect: RectVisual; tapa: BajoTecho
} & Pick<SVGProps<SVGElement>, 'className' | 'onClick' | 'onKeyDown' | 'role' | 'tabIndex' | 'aria-label'>) {
  const comunes = atributos as SVGProps<SVGRectElement> & SVGProps<SVGPolygonElement>
  return tapa
    ? <polygon points={contornoBajoTecho(rect, tapa.marco, tapa.techo).map(p => `${p.x},${p.y}`).join(' ')} {...comunes} />
    : <rect x={rect.x} y={rect.y} width={rect.ancho} height={rect.alto} {...comunes} />
}
