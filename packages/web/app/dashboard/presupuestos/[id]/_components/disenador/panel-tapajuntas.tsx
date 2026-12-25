'use client'

import React from 'react'
import {
  asignarTapajuntasConjunto, contornoCerramiento, type ConfiguracionCerramiento, type TapajuntasConjunto,
} from '@aluminior/core/estructuras'
import type { ModeloComplemento } from './complementos-elemento.tsx'

/** Grupo de opción de cada lado en la plantilla GMT/TAP: `G{n}O0` puesto, `G{n}O1` sin él. */
const LADOS = [['Superior', 1], ['Inferior', 2], ['Izquierdo', 4], ['Derecho', 3]] as const

const opcionesCon = (puestos: (grupo: number) => boolean) =>
  [1, 2, 3, 4].map(grupo => `G${grupo}O${puestos(grupo) ? 0 : 1}`)

/** Pestaña `Tapajuntas` de Productor: el que rodea el conjunto entero. Cada cambio se puede deshacer. */
export function PanelTapajuntas({ configuracion, modelos, onCambiar }: {
  configuracion: ConfiguracionCerramiento
  modelos: readonly ModeloComplemento[]
  onCambiar: (siguiente: ConfiguracionCerramiento) => void
}) {
  const actual = configuracion.tapajuntas
  const puesto = (grupo: number) => !actual?.opciones?.includes(`G${grupo}O1`)
  const aplicar = (tapajuntas: TapajuntasConjunto | null) =>
    onCambiar(asignarTapajuntasConjunto(configuracion, tapajuntas))
  const { anchoMm, altoMm } = contornoCerramiento(configuracion)
  return (
    <div id="panel-tapajuntas" className="al-panel-elemento" aria-label="Tapajuntas del conjunto">
      <div className="al-panel-grupo al-panel-fila">
        <label className="al-designer-measure al-complemento">
          <span className="al-designer-properties-label">Tapajuntas del conjunto</span>
          <select aria-label="Tapajuntas del conjunto" value={actual?.estructuraCodigo ?? ''}
            data-excepcion={Boolean(actual) || undefined}
            onChange={e => aplicar(e.target.value
              ? { ...actual, estructuraCodigo: e.target.value, opciones: actual?.opciones ?? opcionesCon(() => true) }
              : null)}>
            <option value="">Sin tapajuntas</option>
            {actual && !modelos.some(m => m.codigo === actual.estructuraCodigo) && (
              <option value={actual.estructuraCodigo}>{actual.estructuraCodigo}</option>
            )}
            {modelos.map(m => <option key={m.codigo} value={m.codigo}>{m.codigo} · {m.descripcion}</option>)}
          </select>
        </label>
        <label className="al-designer-measure">
          <span className="al-designer-properties-label">Medidas del conjunto</span>
          <input readOnly tabIndex={-1} value={`${anchoMm} x ${altoMm}`} className="cifra" />
        </label>
      </div>
      {actual && (
        <fieldset className="al-panel-grupo al-complementos al-panel-fila">
          <legend>Lados</legend>
          {LADOS.map(([nombre, grupo]) => (
            <label key={grupo} className="al-tapajuntas-lado">
              <input type="checkbox" aria-label={`Tapajuntas lado ${nombre.toLowerCase()}`} checked={puesto(grupo)}
                onChange={e => aplicar({ ...actual,
                  opciones: opcionesCon(g => g === grupo ? e.target.checked : puesto(g)) })} />
              {nombre}
            </label>
          ))}
        </fieldset>
      )}
    </div>
  )
}
