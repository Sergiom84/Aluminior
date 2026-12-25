import React from 'react'
import {
  geometriaAperturaVisual, geometriaCerramiento, lineasBarrotilloVisual, proyectarCerramiento, superficieHojaVisual,
  type ConfiguracionCerramiento, type ElementoColocado, type RectVisual,
} from '@aluminior/core/estructuras'
import { PiezaDibujo, type BajoTecho } from './pieza-dibujo.tsx'

function Rectangulo({ rect, clase, tapa = null }: { rect: RectVisual; clase: string; tapa?: BajoTecho }) {
  return <PiezaDibujo rect={rect} tapa={tapa} className={clase} />
}

function ElementoMiniatura({ elemento, tapa }: { elemento: ElementoColocado; tapa: BajoTecho }) {
  if (elemento.tipo === 'separador') {
    const clase = elemento.clase === 'union' ? 'al-union' : elemento.clase === 'travesano'
      ? 'al-traverse' : 'al-invisible-divider'
    return <Rectangulo rect={elemento} clase={clase} tapa={tapa} />
  }

  // Espesor gráfico acotado al hueco; no modifica las medidas de fabricación.
  const margen = Math.min(3, elemento.ancho / 6, elemento.alto / 6)
  const vidrio = { x: elemento.x + margen, y: elemento.y + margen,
    ancho: elemento.ancho - margen * 2, alto: elemento.alto - margen * 2 }
  const superficie = superficieHojaVisual(vidrio, elemento, margen)
  const apertura = geometriaAperturaVisual(elemento.apertura, vidrio)
  const esOscilobatiente = elemento.apertura === 'oscilobatiente-izquierda'
    || elemento.apertura === 'oscilobatiente-derecha'
  return <g>
    {elemento.apertura !== 'fijo' && <Rectangulo rect={elemento} clase="al-sash" />}
    <Rectangulo rect={vidrio} clase="al-glass" tapa={tapa} />
    {superficie.cristales.flatMap(cristal => lineasBarrotilloVisual(cristal.rect, cristal.barrotillo).map((l, indice) =>
      <line key={`${cristal.id}-${indice}`} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} className="al-muntin" />))}
    {superficie.travesanos.map(({ id, ...rect }) => <Rectangulo key={id} rect={rect} clase="al-traverse" />)}
    {apertura?.trazos.map((trazo, indice) => <path key={indice}
      d={trazo.map((punto, posicion) => `${posicion === 0 ? 'M' : 'L'} ${punto.x} ${punto.y}`).join(' ')}
      className={`al-opening-line${esOscilobatiente && indice === 1 ? ' al-opening-tilt' : ''}`} />)}
  </g>
}

/** Dibujo de la configuración guardada, completo y sin controles de edición. */
export function MiniaturaCerramiento({ configuracion }: { configuracion: ConfiguracionCerramiento }) {
  const geometria = geometriaCerramiento(configuracion)
  const { transformar } = proyectarCerramiento(geometria, {
    ancho: 240, alto: 160, margenX: 6, margenY: 6,
  })
  const modelos = configuracion.modulos.map((modulo) => modulo.estructuraCodigo).join(' + ')
  return <svg className="al-window-drawing" viewBox="0 0 240 160" width="100%"
    role="img" aria-label={`Cerramiento ${modelos}: ${geometria.anchoMm} × ${geometria.altoContractualMm} mm`}
    preserveAspectRatio="xMidYMid meet">
    <g pointerEvents="none">
      {geometria.modulos.filter((modulo) => !modulo.invisible).map((modulo) => {
        const marco = transformar(modulo.rect)
        const tapa = modulo.techo ? { marco, techo: modulo.techo } : null
        return <g key={modulo.id}>
          <Rectangulo rect={marco} clase="al-frame" tapa={tapa} />
          {modulo.elementos.map((elemento) => <ElementoMiniatura key={elemento.id} tapa={tapa}
            elemento={{ ...elemento, ...transformar(elemento) }} />)}
        </g>
      })}
      {geometria.uniones.map((union) => <Rectangulo key={union.id}
        rect={transformar(union.rect)} clase="al-union" />)}
    </g>
  </svg>
}
