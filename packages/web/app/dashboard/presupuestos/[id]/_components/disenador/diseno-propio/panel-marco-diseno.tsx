'use client'

import React from 'react'
import type { InclinacionMarco } from '@aluminior/core/despiece'

type Forma = 'recta' | InclinacionMarco['baja']

export function PanelMarcoDiseno({ inclinacion, anchoMm, altoMm, aviso, onCambiar }: {
  inclinacion: InclinacionMarco | null
  anchoMm: number
  altoMm: number
  aviso: string | null
  onCambiar: (inclinacion: InclinacionMarco | null) => void
}) {
  const lado = inclinacion?.baja === 'izquierda' ? 'i' : 'd'
  const cambiarForma = (forma: Forma) => onCambiar(forma === 'recta'
    ? null : { baja: forma, caidaMm: inclinacion?.caidaMm ?? Math.round(altoMm / 4) })

  return (
    <div className="al-diseno-v3-panel" aria-label="Propiedades de Marco">
      <div className="al-diseno-v3-bloque">
        <div className="al-diseno-v3-cabecera">
          <h4 className="al-diseno-v3-titulo">Marco</h4>
          <span className="cifra">{`${anchoMm} × ${altoMm} mm`}</span>
        </div>
        <label className="al-designer-measure">
          <span className="al-designer-properties-label">Curvas y Formas</span>
          <select aria-label="Forma del marco" value={inclinacion?.baja ?? 'recta'}
            onChange={e => cambiarForma(e.target.value as Forma)}>
            <option value="recta">Recta</option>
            <option value="izquierda">Inclinada (Izquierda)</option>
            <option value="derecha">Inclinada (Derecha)</option>
          </select>
        </label>
        {inclinacion && (
          <div className="al-diseno-v3-fila">
            <label className="al-designer-measure">
              <span className="al-designer-properties-label">{`H${lado} (mm)`}</span>
              <input aria-label={`H${lado} (mm)`} type="number" min={1} max={altoMm - 1} step={1} className="cifra"
                value={inclinacion.caidaMm} onChange={e => onCambiar({ ...inclinacion, caidaMm: Number(e.target.value) || 0 })} />
            </label>
            <label className="al-designer-measure">
              <span className="al-designer-properties-label">{`L${lado} (mm)`}</span>
              <input readOnly tabIndex={-1} value={anchoMm} className="cifra" />
            </label>
          </div>
        )}
        {aviso && <p role="alert">{aviso}</p>}
      </div>
    </div>
  )
}
