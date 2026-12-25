'use client'

import React from 'react'
import {
  TIPO_UNION_INTERIOR, UNION_SIN_CONFIGURAR, UNIONES_VISUALES, unionesOfrecidas, type UnionCerramiento, type UnionVisual,
} from '@aluminior/core/estructuras'
import { aplicarConIntro } from './envio-implicito.ts'
import type { BorradorUnion } from './use-borradores-cerramiento.ts'
import { AcabadosElemento, type AcabadoCatalogo } from './disenador/acabados-elemento.tsx'

export function EditorUnion({ union, indice, pendiente, onChange, onActualizar, onDescartar,
  onSiguienteUnion = null, onActualizarTodas = null, catalogoUniones = UNIONES_VISUALES, series = [], acabados = [], conTipo = false }: {
  /** La unión guardada con su borrador encima; los acabados del borrador van en la raíz. */
  union: UnionCerramiento & BorradorUnion; indice: number; pendiente: boolean
  onChange: (cambios: BorradorUnion) => void
  onActualizar: () => void; onDescartar: () => void
  onSiguienteUnion?: (() => void) | null
  /** Copia código y acabados de esta unión a todas; null con una sola unión. */
  onActualizarTodas?: (() => void) | null
  catalogoUniones?: readonly UnionVisual[]
  /** Series de los dos elementos que junta. */
  series?: readonly string[]
  acabados?: readonly AcabadoCatalogo[]
  /** Solo las uniones laterales de la fila superior tienen tipo. */
  conTipo?: boolean
}) {
  const acabado = (campo: 'acabadoCodigo' | 'acabadoAccesoriosCodigo') =>
    Object.hasOwn(union, campo) ? union[campo] ?? '' : union.materiales?.[campo] ?? ''
  const ofrecidas = unionesOfrecidas(catalogoUniones, series)
  const opciones = ofrecidas.some(item => item.codigo === union.codigo) || !union.codigo
    ? ofrecidas
    : [...ofrecidas, ...catalogoUniones.filter(item => item.codigo === union.codigo)]
  const catalogo = opciones.find(item => item.codigo === union.codigo)
  const propias = opciones.filter(item => item.seriesEspecificas)
  const libres = opciones.filter(item => !item.seriesEspecificas)
  const opcion = (item: UnionVisual) => <option key={item.codigo} value={item.codigo}>
    {item.codigo} · {item.descripcion}
  </option>
  return <fieldset onKeyDown={aplicarConIntro(pendiente ? onActualizar : null)}>
    <legend>Unión {indice}</legend>
    <label>Unión
      <select aria-label={`Código unión ${indice}`} value={union.codigo} onChange={evento => {
        if (evento.target.value === UNION_SIN_CONFIGURAR.codigo) {
          onChange({ ...UNION_SIN_CONFIGURAR })
          return
        }
        const elegido = opciones.find(item => item.codigo === evento.target.value)
        if (elegido) onChange({ codigo: elegido.codigo, grosorMm: elegido.grosorMm })
      }}>
        <option value={UNION_SIN_CONFIGURAR.codigo}>*(UNION NO CONFIG.)</option>
        {propias.length > 0
          ? <>
              <optgroup label={`Para ${series.join(' y ') || 'series concretas'}`}>{propias.map(opcion)}</optgroup>
              <optgroup label="Para cualquier serie">{libres.map(opcion)}</optgroup>
            </>
          : opciones.map(opcion)}
      </select>
    </label>
    {catalogo && <span className="al-union-descripcion">{catalogo.descripcion}</span>}
    {catalogo?.codigo && <img alt={catalogo.codigo} className="al-union-elegida"
      src={`/dashboard/articulos/uniones/imagen?archivo=${encodeURIComponent(catalogo.imagen || `${catalogo.codigo}.bmp`)}`}
      onError={evento => { evento.currentTarget.hidden = true }} />}
    <label>Longitud
      <input aria-label={`Longitud unión ${indice}`} type="number" min={1} step="any"
        value={Number.isFinite(union.longitudMm) ? union.longitudMm : ''}
        onChange={evento => onChange({ longitudMm: evento.target.valueAsNumber })} />
      <span>mm</span>
    </label>
    <label>Grosor
      <input aria-label={`Grosor unión ${indice}`} type="number" min={0} step="any"
        readOnly value={Number.isFinite(union.grosorMm) ? union.grosorMm : ''} />
      <span>mm</span>
    </label>
    {conTipo && <label>Tipo de unión
      <select aria-label={`Tipo unión ${indice}`} value={union.tipo ?? ''}
        onChange={evento => onChange({ tipo: evento.target.value === TIPO_UNION_INTERIOR ? TIPO_UNION_INTERIOR : undefined })}>
        <option value="">Exterior</option>
        <option value={TIPO_UNION_INTERIOR}>Interior</option>
      </select>
    </label>}
    {acabados.length > 0 && <AcabadosElemento acabados={acabados} valor={acabado} onChange={onChange}
      elemento={`unión ${indice}`} />}
    <button type="button" className="al-command-primary" disabled={!pendiente} onClick={onActualizar}
      aria-label={`Actualizar unión ${indice}`}>Actualizar</button>
    {onActualizarTodas && <button type="button" className="al-command" onClick={onActualizarTodas}>
      Actualizar todas las uniones
    </button>}
    {pendiente && <button type="button" className="al-command" onClick={onDescartar}
      aria-label={`Descartar cambios unión ${indice}`}>Descartar cambios</button>}
    {onSiguienteUnion && <button type="button" className="al-command" onClick={onSiguienteUnion}>
      Siguiente unión
    </button>}
  </fieldset>
}
