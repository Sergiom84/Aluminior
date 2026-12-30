import React from 'react'
import { atributosCampo, bordeCampo } from '../../_lib/campos.ts'
import { MensajeError } from './mensaje-error.tsx'
import styles from '../presupuesto-movil.module.css'

const entrada = 'w-full rounded-md border px-3 py-2 text-sm'
const estilo = { background: 'var(--al-surface)', borderColor: 'var(--al-border-strong)' }

/** Línea con texto y precio propios: es el artículo VARIOS sin tener que saber su código. */
export function CamposLineaLibre({ err }: { err: Record<string, string[] | undefined> }) {
  const borde = (campo: string) => ({ ...estilo, borderColor: bordeCampo(campo, err, estilo.borderColor) })
  return (
    <div className={styles.fields}>
      <input type="hidden" name="codigo" value="VARIOS" />
      <input type="hidden" name="acabadoCodigo" value="" />
      <div style={{ gridColumn: '1 / -1' }}>
        <label htmlFor="libre-conceptoVarios">Descripción</label>
        <textarea {...atributosCampo('conceptoVarios', err, 'libre')} className={entrada} required
          maxLength={2000} rows={3} style={borde('conceptoVarios')} />
        <MensajeError campo="conceptoVarios" errores={err} prefijo="libre" />
      </div>
      <div className="col-span-3">
        <label htmlFor="libre-precioUnitarioManual">Precio por unidad, sin IVA (€)</label>
        <input {...atributosCampo('precioUnitarioManual', err, 'libre')} type="number" min={0} step="0.01" required
          className={`cifra ${entrada}`} style={borde('precioUnitarioManual')} />
        <MensajeError campo="precioUnitarioManual" errores={err} prefijo="libre" />
      </div>
      <div className="col-span-3">
        <label htmlFor="libre-cantidad">Cdad.</label>
        <input {...atributosCampo('cantidad', err, 'libre')} type="number" defaultValue={1} min={1} step={1}
          className={`cifra ${entrada}`} style={borde('cantidad')} />
        <MensajeError campo="cantidad" errores={err} prefijo="libre" />
      </div>
    </div>
  )
}
