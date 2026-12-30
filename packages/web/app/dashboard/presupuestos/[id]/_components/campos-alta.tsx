'use client'
import { useState } from 'react'

import { atributosCampo, bordeCampo } from '../../_lib/campos.ts'
import { MensajeError } from './mensaje-error.tsx'
import styles from '../presupuesto-movil.module.css'
import { ELEMENTOS_SUELTOS_CON_CARGO } from '../../_lib/articulos/elemento-suelto.ts'
import { TablaCargos } from './cargos-adicionales/tabla-cargos.tsx'
import { CampoVidrio } from './vidrios/campo-vidrio.tsx'
import { CampoPrecioColocacion } from './campo-precio-colocacion.tsx'
import { useRotuloSerie } from './nombres-serie.tsx'

const entrada = 'w-full rounded-md border px-3 py-2 text-sm'
const estilo = { background: 'var(--al-surface)', borderColor: 'var(--al-border-strong)' }

export function acabadoPorDefecto(acabados: { codigo: string }[]): string {
  return acabados.some((item) => item.codigo === 'L') ? 'L' : ''
}

export function CamposCerramiento({
  err, series, acabados, serie, setSerie, vidrio, setVidrio, reinicio = 0, varios = false,
  presupuestoId = '', precioColocacionDefecto = '30.00', onDefectoGuardado,
}: {
  err: Record<string, string[] | undefined>
  series: string[]
  acabados: { codigo: string; descripcion: string }[]
  serie: string
  setSerie: (valor: string) => void
  vidrio: string
  setVidrio: (valor: string) => void
  /**
   * Cambia tras cada alta. Ubicación, Cdad., horas y PVP manual son de la
   * línea, no de la sesión: si sobrevivieran, la siguiente ventana heredaría
   * unidades, mano de obra o un precio fijo sin que nadie lo vea. Aca. Acc. sí
   * pasa a la línea siguiente, como en Productor (0017, 27/12).
   */
  reinicio?: number
  /** Con varios elementos estos materiales son los generales: cada elemento puede llevar los suyos. */
  varios?: boolean
  presupuestoId?: string
  precioColocacionDefecto?: string
  onDefectoGuardado?: (nuevoPrecio: string) => void
}) {
  const general = varios ? ' general' : ''
  const rotulo = useRotuloSerie()
  return (
    <div className={`${styles.fields} ${styles.filaCerramiento}`}>
      <div>
        <label htmlFor="referencia">Ubicación</label>
        <input key={`ubi-${reinicio}`} {...atributosCampo('referencia', err)} className={entrada}
          style={{ ...estilo, borderColor: bordeCampo('referencia', err, estilo.borderColor) }}
          placeholder="SALÓN" />
        <MensajeError campo="referencia" errores={err} />
      </div>
      <div>
        <label htmlFor="serieCodigo">Serie{general}</label>
        <select {...atributosCampo('serieCodigo', err)} value={serie}
          onChange={(evento) => setSerie(evento.target.value)} className={entrada}
          style={{ ...estilo, borderColor: bordeCampo('serieCodigo', err, estilo.borderColor) }}>
          <option value="">Elegir…</option>
          {serie && !series.includes(serie) && (
            <option value={serie}>{rotulo(serie)} · no sirve para estos modelos</option>
          )}
          {series.map((item) => <option key={item} value={item}>{rotulo(item)}</option>)}
        </select>
        <MensajeError campo="serieCodigo" errores={err} />
      </div>
      <div>
        <label htmlFor="vidrioCodigo">Vidrio{general}</label>
        <CampoVidrio {...atributosCampo('vidrioCodigo', err)} className={entrada}
          style={{ ...estilo, borderColor: bordeCampo('vidrioCodigo', err, estilo.borderColor) }}
          placeholder="Elegir…"
          value={vidrio} onChange={setVidrio} />
        <MensajeError campo="vidrioCodigo" errores={err} />
      </div>
      <div>
        <label htmlFor="varianteAcristalamiento" className="break-words">Acristalamiento</label>
        <select id="varianteAcristalamiento" name="varianteAcristalamiento" defaultValue="2"
          className={entrada} style={estilo}>
          <option value="2">Doble cristal</option>
          <option value="1">Cristal sencillo</option>
        </select>
      </div>
      <div>
        <label htmlFor="acabadoCodigo">Acabado{general}</label>
        <select id="acabadoCodigo" name="acabadoCodigo" defaultValue={acabadoPorDefecto(acabados)}
          className={entrada} style={estilo}>
          <option value="">— sin acabado —</option>
          {acabados.map((item) => (
            <option key={item.codigo} value={item.codigo}>{item.codigo} · {item.descripcion}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="acabadoAccesoriosCodigo">Aca. Acc.</label>
        <select id="acabadoAccesoriosCodigo" name="acabadoAccesoriosCodigo" defaultValue=""
          className={entrada} style={estilo}>
          <option value="">Según acabado</option>
          {acabados.map((item) => (
            <option key={item.codigo} value={item.codigo}>{item.codigo} · {item.descripcion}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="precioUnitarioManual">PVP manual (€)</label>
        <input key={`pvp-${reinicio}`} {...atributosCampo('precioUnitarioManual', err)} type="number" min={0} step="0.01"
          className={`cifra ${entrada}`} placeholder="Automático"
          style={{ ...estilo, borderColor: bordeCampo('precioUnitarioManual', err, estilo.borderColor) }} />
        <MensajeError campo="precioUnitarioManual" errores={err} />
      </div>
      <div>
        <label htmlFor="cantidad">Cdad.</label>
        <input key={`cant-${reinicio}`} {...atributosCampo('cantidad', err)} type="number" defaultValue={1} min={1} step={1}
          className={`cifra ${entrada}`}
          style={{ ...estilo, borderColor: bordeCampo('cantidad', err, estilo.borderColor) }} />
        <MensajeError campo="cantidad" errores={err} />
      </div>
      <div>
        <label htmlFor="horasFabricacion">Horas de fabricación</label>
        <input key={`h-fab-${reinicio}`} {...atributosCampo('horasFabricacion', err)} type="number" min={0} step="0.01"
          defaultValue={0} className={`cifra ${entrada}`}
          style={{ ...estilo, borderColor: bordeCampo('horasFabricacion', err, estilo.borderColor) }} />
        <MensajeError campo="horasFabricacion" errores={err} />
      </div>
      <div>
        <label htmlFor="horasColocacion">Horas de colocación</label>
        <input key={`h-col-${reinicio}`} {...atributosCampo('horasColocacion', err)} type="number" min={0} step="0.01"
          defaultValue={0} className={`cifra ${entrada}`}
          style={{ ...estilo, borderColor: bordeCampo('horasColocacion', err, estilo.borderColor) }} />
        <MensajeError campo="horasColocacion" errores={err} />
      </div>
      <CampoPrecioColocacion
        key={`precio-col-${reinicio}-${precioColocacionDefecto}`}
        presupuestoId={presupuestoId}
        precioInicial={precioColocacionDefecto}
        precioDefecto={precioColocacionDefecto}
        err={err}
        claseEntrada={entrada}
        estiloEntrada={estilo}
        onDefectoGuardado={onDefectoGuardado} />
    </div>
  )
}

export function CamposArticulo({
  err, acabados, presupuestoId,
}: {
  err: Record<string, string[] | undefined>
  acabados: { codigo: string; descripcion: string }[]
  presupuestoId: string
}) {
  const [codigo, setCodigo] = useState('')
  const varios = codigo === 'VARIOS'
  return (
    <div className={styles.fields}>
      <div className="col-span-3">
        <label htmlFor="articulo-codigo">Artículo</label>
        <input {...atributosCampo('codigo', err, 'articulo')} className={entrada}
          style={{ ...estilo, borderColor: bordeCampo('codigo', err, estilo.borderColor) }}
          onChange={e => {
            e.target.value = e.target.value.toUpperCase()
            setCodigo(e.target.value.trim())
          }}
          placeholder="PSM001 o VARIOS" />
        <MensajeError campo="codigo" errores={err} prefijo="articulo" />
      </div>
      {varios && <div style={{ gridColumn: '1 / -1' }}>
        <label htmlFor="articulo-conceptoVarios">Descripción de VARIOS</label>
        <textarea {...atributosCampo('conceptoVarios', err, 'articulo')} className={entrada}
          maxLength={2000} rows={2} style={estilo} />
        <MensajeError campo="conceptoVarios" errores={err} prefijo="articulo" />
      </div>}
      <div className="col-span-3">
        <label htmlFor="articulo-acabadoCodigo">Acabado</label>
        <select id="articulo-acabadoCodigo" name="acabadoCodigo" defaultValue="" className={entrada} style={estilo}>
          <option value="">Genérico / no aplica</option>
          {acabados.map((item) => (
            <option key={item.codigo} value={item.codigo}>{item.codigo} · {item.descripcion}</option>
          ))}
        </select>
      </div>
      <div className="col-span-3">
        <label htmlFor="articulo-referencia">Ubicación</label>
        <input {...atributosCampo('referencia', err, 'articulo')} className={entrada}
          style={{ ...estilo, borderColor: bordeCampo('referencia', err, estilo.borderColor) }}
          placeholder="SALÓN" />
        <MensajeError campo="referencia" errores={err} prefijo="articulo" />
      </div>
      <div className="col-span-3">
        <label htmlFor="articulo-anchoMm">Ancho (mm)</label>
        <input {...atributosCampo('anchoMm', err, 'articulo')} type="number" min={0} step="0.01"
          className={`cifra ${entrada}`}
          style={{ ...estilo, borderColor: bordeCampo('anchoMm', err, estilo.borderColor) }} />
        <MensajeError campo="anchoMm" errores={err} prefijo="articulo" />
      </div>
      <div className="col-span-3">
        <label htmlFor="articulo-altoMm">Alto (mm)</label>
        <input {...atributosCampo('altoMm', err, 'articulo')} type="number" min={0} step="0.01"
          className={`cifra ${entrada}`}
          style={{ ...estilo, borderColor: bordeCampo('altoMm', err, estilo.borderColor) }} />
        <MensajeError campo="altoMm" errores={err} prefijo="articulo" />
      </div>
      <div className="col-span-3">
        <label htmlFor="articulo-precioUnitarioManual">PVP manual (€)</label>
        <input {...atributosCampo('precioUnitarioManual', err, 'articulo')} type="number" min={0} step="0.01"
          className={`cifra ${entrada}`} placeholder="Automático"
          style={{ ...estilo, borderColor: bordeCampo('precioUnitarioManual', err, estilo.borderColor) }} />
        <MensajeError campo="precioUnitarioManual" errores={err} prefijo="articulo" />
      </div>
      <div className="col-span-3">
        <label htmlFor="articulo-cantidad">Cdad.</label>
        <input {...atributosCampo('cantidad', err, 'articulo')} type="number" defaultValue={1} min={varios ? 0 : 1} step={1}
          className={`cifra ${entrada}`}
          style={{ ...estilo, borderColor: bordeCampo('cantidad', err, estilo.borderColor) }} />
        <MensajeError campo="cantidad" errores={err} prefijo="articulo" />
      </div>
      {ELEMENTOS_SUELTOS_CON_CARGO.includes(codigo) &&
        <TablaCargos presupuestoId={presupuestoId} acabados={acabados} errores={err.cargosAdicionales} />}
    </div>
  )
}
