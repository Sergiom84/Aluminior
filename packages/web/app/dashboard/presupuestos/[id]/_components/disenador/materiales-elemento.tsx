'use client'

import React from 'react'
import type { CambiosMaterial, MaterialesGenerales, ModuloCerramiento } from '@aluminior/core/estructuras'
import { CampoVidrio } from '../vidrios/campo-vidrio.tsx'
import { AcabadosElemento, type AcabadoCatalogo } from './acabados-elemento.tsx'

/**
 * PERFILES, VIDRIO y acabados del elemento. Vacío significa heredar el valor
 * general de la línea; lo escrito es una excepción del elemento que se aplica
 * con Actualizar.
 */
export function MaterialesElemento({ modulo, borrador, generales, series, acabados = [], onChange }: {
  modulo: ModuloCerramiento
  borrador: CambiosMaterial
  generales: MaterialesGenerales
  series: readonly string[]
  acabados?: readonly AcabadoCatalogo[]
  onChange: (cambios: CambiosMaterial) => void
}) {
  const valor = (campo: keyof CambiosMaterial) => Object.hasOwn(borrador, campo)
    ? borrador[campo] ?? '' : modulo.materiales?.[campo] ?? ''
  const general = (campo: keyof CambiosMaterial) => `General · ${generales[campo] || 'sin asignar'}`
  const serie = valor('serieCodigo')
  const serieMal = Boolean(!serie && generales.serieCodigo && series.length && !series.includes(generales.serieCodigo))
  return <>
    <label className="al-designer-measure">
      <span className="al-designer-properties-label">Perfiles del elemento</span>
      <select value={serie} data-excepcion={Boolean(serie) || undefined} aria-invalid={serieMal || undefined}
        onChange={(evento) => onChange({ serieCodigo: evento.target.value || null })}>
        <option value="">{general('serieCodigo')}{serieMal && ' · no sirve para este modelo'}</option>
        {serie && !series.includes(serie) && <option value={serie}>{serie}</option>}
        {series.map((codigo) => <option key={codigo} value={codigo}>{codigo}</option>)}
      </select>
    </label>
    <label className="al-designer-measure">
      <span className="al-designer-properties-label">Vidrio del elemento</span>
      <CampoVidrio aria-label="Vidrio del elemento" value={valor('vidrioCodigo')} placeholder={general('vidrioCodigo')}
        data-excepcion={Boolean(valor('vidrioCodigo')) || undefined} className="cifra"
        onChange={codigo => onChange({ vidrioCodigo: codigo || null })} />
    </label>
    {acabados.length > 0 && <AcabadosElemento acabados={acabados} valor={valor} onChange={onChange}
      elemento="del elemento" claseCampo="al-designer-measure" />}
  </>
}
