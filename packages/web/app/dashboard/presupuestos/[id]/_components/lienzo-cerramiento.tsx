'use client'

import { useRef } from 'react'
import {
  geometriaAperturaVisual, geometriaCerramiento, lineasBarrotilloVisual, superficieHojaVisual, opcionMarcadaCompacto, plantillaDiseno,
  type AnclajeLibre, type ConfiguracionCerramiento, type ElementoColocado, type RectVisual,
} from '@aluminior/core/estructuras'
import { PiezaDibujo, type BajoTecho } from './pieza-dibujo.tsx'
import { AnclajesLienzo, useSoltarEnLienzo } from './disenador/anclajes-lienzo.tsx'
import { CajonPersiana } from './disenador/cajon-lienzo.tsx'
import { useArrastreModulo, type MovimientoLienzo } from './disenador/use-arrastre-modulo.ts'

export type ParteVisual = 'marco' | 'hoja' | 'vidrio' | 'travesano' | 'union'
export type ParteSeleccionada = { moduloId: string; elemento: string; parte: ParteVisual }

export function LienzoCerramiento({ configuracion, moduloActivoId, seleccion, onModuloActivo, onSeleccion,
  insercion, movimiento }: {
  configuracion: ConfiguracionCerramiento
  moduloActivoId: string
  seleccion: ParteSeleccionada
  onModuloActivo: (id: string) => void
  onSeleccion: (seleccion: ParteSeleccionada) => void
  /** Miniatura preparada o en arrastre: muestra los anclajes libres. */
  insercion?: { activa: boolean; onInsertar: (anclaje: AnclajeLibre) => void }
  /** Recolocar un elemento ya colocado, arrastrándolo o eligiendo destino. */
  movimiento?: MovimientoLienzo
}) {
  const geometria = geometriaCerramiento(configuracion)
  const tamano = Math.max(geometria.anchoVisibleMm, geometria.altoVisibleMm)
  const margen = Math.max(40, tamano * .06)
  const svg = useRef<SVGSVGElement>(null)
  const soltar = useSoltarEnLienzo({ svg, configuracion, activa: Boolean(insercion?.activa),
    tamanoMm: tamano, onInsertar: insercion?.onInsertar ?? (() => undefined) })
  const arrastre = useArrastreModulo({ svg, movimiento, tamanoMm: tamano })
  return (
    <svg ref={svg} className="al-chain-drawing" {...soltar.manejadores} {...arrastre.manejadores}
      data-moviendo={movimiento?.moduloId ? true : undefined}
      viewBox={`${-margen} ${-margen} ${geometria.anchoVisibleMm + margen * 2} ${geometria.altoVisibleMm + margen * 2}`}
      preserveAspectRatio="xMidYMid meet" role="group" aria-label="Composición del cerramiento">
      {geometria.modulos.map((modulo, indice) => {
        const datos = configuracion.modulos[indice]!
        const plantilla = plantillaDiseno(datos.estructuraCodigo)
        const activa = modulo.id === moduloActivoId
        const compacto = datos.compacto
        const tapa: BajoTecho = modulo.techo ? { marco: modulo.rect, techo: modulo.techo } : null
        return (
          <g key={modulo.id} data-modulo-id={modulo.id} role="button" tabIndex={0}
            aria-label={`Elemento ${indice}: ${plantilla?.descripcion ?? datos.estructuraCodigo}`}
            data-selected={activa} className="al-chain-module" data-invisible={modulo.invisible || undefined}
            data-movible={movimiento?.puedeMover(modulo.id) || undefined}
            data-en-movimiento={movimiento?.moduloId === modulo.id || undefined}
            onPointerDown={(evento) => arrastre.alPulsarModulo(evento, modulo.id)}
            onClick={() => {
              onModuloActivo(modulo.id)
              const hueco = modulo.elementos.find((elemento) => elemento.tipo === 'hueco')
              if (hueco) onSeleccion({ moduloId: modulo.id, elemento: hueco.id, parte: 'vidrio' })
            }}
            onKeyDown={(evento) => {
              if (evento.key === 'Enter' || evento.key === ' ') {
                evento.preventDefault()
                evento.currentTarget.dispatchEvent(new MouseEvent('click', { bubbles: true }))
              }
            }}>
            {modulo.invisible
              // Hueco (DS3): ocupa su sitio, sin marco ni vidrio; solo un contorno para poder seleccionarlo.
              ? <rect {...svgRect(modulo.rect)} className={activa ? 'al-hueco-invisible al-module-selected' : 'al-hueco-invisible'} />
              : <PiezaDibujo rect={modulo.rect} tapa={tapa} className={activa ? 'al-frame al-module-selected' : 'al-frame'} />}
            {!modulo.invisible && modulo.elementos.length === 0 && (
              <text x={modulo.rect.x + modulo.rect.ancho / 2} y={modulo.rect.y + modulo.rect.alto / 2}
                textAnchor="middle" className="cifra">{datos.estructuraCodigo}</text>
            )}
            {!modulo.invisible && modulo.elementos.map((elemento) => <ElementoModulo key={`${modulo.id}-${elemento.id}`}
              elemento={elemento} tapa={tapa} moduloId={modulo.id} seleccion={seleccion} onSeleccion={onSeleccion} />)}
            {!modulo.invisible && compacto && (
              <CajonPersiana rect={modulo.rect} altoCajonMm={compacto.altoCajonMm} altoModuloMm={datos.altoMm}
                guiaCentral={opcionMarcadaCompacto(compacto.opciones, 1) === 1}
                conGuias={Boolean(compacto.guiaIzquierda || compacto.guiaDerecha)} />
            )}
          </g>
        )
      })}
      {geometria.uniones.map((union, indice) => (
        <g key={union.id} role="button" tabIndex={0} className="al-chain-union"
          aria-label={`Unión ${indice + 1}: ${union.codigo || 'sin configurar'}`}
          data-selected={seleccion.parte === 'union' && seleccion.elemento === union.id}
          onClick={() => onSeleccion({ moduloId: union.id, elemento: union.id, parte: 'union' })}
          onKeyDown={(evento) => {
            if (evento.key === 'Enter' || evento.key === ' ') {
              evento.preventDefault()
              onSeleccion({ moduloId: union.id, elemento: union.id, parte: 'union' })
            }
          }}>
          <rect {...svgRect(union.rect)} className="al-union" data-sin-configurar={!union.codigo || undefined} />
          <title>{union.codigo || 'Unión sin configurar'}</title>
        </g>
      ))}
      {insercion?.activa && !movimiento?.moduloId && <AnclajesLienzo configuracion={configuracion}
        radioMm={tamano * .014} resaltado={soltar.resaltado} onInsertar={insercion.onInsertar} />}
      {movimiento?.moduloId && <AnclajesLienzo configuracion={configuracion} radioMm={tamano * .014}
        resaltado={arrastre.resaltado} onInsertar={movimiento.onMover} anclajes={movimiento.anclajes} accion="Mover" />}
    </svg>
  )
}

function ElementoModulo({ elemento, tapa, moduloId, seleccion, onSeleccion }: {
  elemento: ElementoColocado
  tapa: BajoTecho
  moduloId: string
  seleccion: ParteSeleccionada
  onSeleccion: (seleccion: ParteSeleccionada) => void
}) {
  const seleccionado = seleccion.moduloId === moduloId && seleccion.elemento === elemento.id
  if (elemento.tipo === 'separador') {
    const parte = elemento.clase === 'union' ? 'union' : 'travesano'
    const clase = elemento.clase === 'union' ? 'al-union' : elemento.clase === 'travesano'
      ? 'al-traverse' : 'al-invisible-divider'
    return <PiezaDibujo rect={elemento} tapa={tapa} role="button" tabIndex={0}
      aria-label={`${parte === 'union' ? 'Unión' : 'Travesaño'} ${elemento.id}`}
      className={`${clase}${seleccionado ? ' al-part-selected' : ''}`}
      onClick={(evento) => { evento.stopPropagation(); onSeleccion({ moduloId, elemento: elemento.id, parte }) }}
      onKeyDown={(evento) => {
        if (evento.key === 'Enter' || evento.key === ' ') {
          evento.preventDefault(); evento.stopPropagation(); onSeleccion({ moduloId, elemento: elemento.id, parte })
        }
      }} />
  }
  const grosor = Math.min(elemento.ancho, elemento.alto) * .055
  const interior = contraer(elemento, grosor)
  const superficie = superficieHojaVisual(interior, elemento, grosor)
  return (
    <g>
      {elemento.apertura !== 'fijo' && <rect {...svgRect(elemento)} className="al-sash" />}
      <PiezaDibujo rect={interior} tapa={tapa} role="button" tabIndex={0}
        aria-label={`Vidrio ${elemento.id}`}
        className={seleccionado && seleccion.parte === 'vidrio' ? 'al-glass al-part-selected' : 'al-glass'}
        onClick={(evento) => { evento.stopPropagation(); onSeleccion({ moduloId, elemento: elemento.id, parte: 'vidrio' }) }}
        onKeyDown={(evento) => {
          if (evento.key === 'Enter' || evento.key === ' ') {
            evento.preventDefault(); evento.stopPropagation(); onSeleccion({ moduloId, elemento: elemento.id, parte: 'vidrio' })
          }
        }} />
      <g pointerEvents="none">
        {superficie.cristales.flatMap(cristal => lineasBarrotilloVisual(cristal.rect, cristal.barrotillo).map((l, indice) =>
          <line key={`${cristal.id}-${indice}`} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} className="al-muntin" />))}
        {superficie.travesanos.map(({ id, ...rect }) => <rect key={id} {...svgRect(rect)} className="al-traverse" />)}
      </g>
      <Simbolo elemento={elemento} rect={interior} />
    </g>
  )
}

function contraer(rect: RectVisual, grosor: number): RectVisual {
  return { x: rect.x + grosor, y: rect.y + grosor,
    ancho: Math.max(1, rect.ancho - grosor * 2), alto: Math.max(1, rect.alto - grosor * 2) }
}

function svgRect(rect: RectVisual) {
  return { x: rect.x, y: rect.y, width: rect.ancho, height: rect.alto }
}

function Simbolo({ elemento, rect }: { elemento: Extract<ElementoColocado, { tipo: 'hueco' }>; rect: RectVisual }) {
  const apertura = geometriaAperturaVisual(elemento.apertura, rect)
  if (!apertura) return null
  return <g pointerEvents="none">
    {apertura.trazos.map((trazo, indice) => <path key={indice}
      d={trazo.map((punto, posicion) => `${posicion === 0 ? 'M' : 'L'} ${punto.x} ${punto.y}`).join(' ')}
      className="al-opening-line" />)}
    {elemento.manilla && <circle cx={apertura.xCierre} cy={rect.y + rect.alto / 2}
      r={Math.max(2, Math.min(rect.ancho, rect.alto) * .012)} className="al-handle-mark" />}
  </g>
}
