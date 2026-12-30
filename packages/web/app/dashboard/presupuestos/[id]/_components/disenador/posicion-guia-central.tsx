import React from 'react'
import type { CompactoModulo } from '@aluminior/core/estructuras'

/** Distancia de la guía central desde la derecha. Vacío: en el centro. */
export function PosicionGuiaCentral({ compacto, anchoMm, onChange }: {
  compacto: CompactoModulo
  anchoMm: number
  onChange: (compacto: CompactoModulo) => void
}) {
  return (
    <label className="al-designer-measure al-complemento-corto">
      <span className="al-designer-properties-label">Guía central desde dcha. (mm)</span>
      <input type="number" min={1} max={anchoMm - 1} step={1} className="cifra"
        aria-label="Guía central desde la derecha (mm)" placeholder="Al centro"
        value={compacto.posicionGuiaCentralMm || ''}
        onChange={(e) => {
          const { posicionGuiaCentralMm: _previa, ...resto } = compacto
          const mm = Number(e.target.value)
          onChange(mm > 0 ? { ...resto, posicionGuiaCentralMm: mm } : resto)
        }} />
    </label>
  )
}
