'use client'

import React from 'react'

/** Altura total del compacto. Vacía toma la de la columna; escrita, manda (Productor: «Forzar medidas manuales»). */
export function AlturaCompacto({ valorMm, automaticaMm, onChange }: {
  valorMm: number | undefined
  automaticaMm: number
  onChange: (alturaTotalMm: number | undefined) => void
}) {
  return (
    <label className="al-designer-measure al-complemento-corto">
      <span className="al-designer-properties-label">Altura total (mm)</span>
      <input type="number" min={1} step="any" aria-label="Altura total del compacto (mm)" className="cifra"
        value={valorMm ?? ''} placeholder={String(automaticaMm)} data-excepcion={valorMm !== undefined || undefined}
        onChange={(e) => onChange(e.target.value === '' ? undefined : Number(e.target.value))} />
    </label>
  )
}
