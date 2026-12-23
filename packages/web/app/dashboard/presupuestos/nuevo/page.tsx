'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAltaPresupuesto } from './use-alta-presupuesto.ts'
import { Shell } from '../../_components/shell.tsx'
import { SelectorCliente } from './selector-cliente.tsx'
import { siguienteNumeroPresupuesto } from './siguiente-numero.ts'
import { SelectorFormaPago } from './selector-forma-pago.tsx'

export default function NuevoPresupuesto() {
  const router = useRouter()
  const { estado, accion, enviando, recuperando, mensaje } = useAltaPresupuesto()

  const [numero, setNumero] = useState<number | null>(null)
  useEffect(() => {
    let vigente = true
    siguienteNumeroPresupuesto().then(n => { if (vigente) setNumero(n) }).catch(() => {})
    return () => { vigente = false }
  }, [])

  const err = estado && !estado.ok ? estado.errores : {}
  const entrada = 'w-full rounded-md border px-3 py-2 text-sm'
  const estilo = { background: 'var(--al-surface)', borderColor: 'var(--al-border-strong)' }

  return (
    <Shell moduloActivo="presupuestos">
      <form action={accion} className="al-new-document">
        {mensaje && (
          <div role="alert" className="al-form-alert"
            style={{ background: 'var(--al-error-soft)', borderColor: 'var(--al-error)' }}>
            {mensaje}
          </div>
        )}

        <header className="al-document-heading">
          <h2>Nuevo Presupuesto</h2>
        </header>

        <fieldset disabled={recuperando || enviando} className="al-new-document-fields">
          <div className="al-new-document-grid">
            <div>
              <label htmlFor="delegacion">Delegación</label>
              <input id="delegacion" value="0016" readOnly aria-readonly="true" className={entrada} style={estilo} />
            </div>

            <SelectorCliente errores={err.clienteCodigo} />

            <div className="al-span-2">
              <label htmlFor="nombreLibre">Nombre</label>
              <input id="nombreLibre" name="nombreLibre" className={entrada}
                style={{ ...estilo, borderColor: err.nombreLibre ? 'var(--al-error)' : estilo.borderColor }}
                placeholder="Nombre libre" autoFocus />
              {err.nombreLibre && (
                <p className="mt-1 text-xs" style={{ color: 'var(--al-error)' }}>
                  {err.nombreLibre.join('. ')}
                </p>
              )}
            </div>

            <div className="al-span-2">
              <label htmlFor="obraTexto">Obra</label>
              <input id="obraTexto" name="obraTexto" className={entrada} style={estilo}
                placeholder="Descripción de la obra" />
            </div>

            <div>
              <label htmlFor="serie">Serie</label>
              <input id="serie" value="A" readOnly aria-readonly="true" className={entrada} style={estilo} />
            </div>

            <div>
              <label htmlFor="numero">Nº Presupuesto</label>
              <input id="numero" value={numero ?? ''} readOnly aria-readonly="true" className={entrada} style={estilo} />
            </div>

            <div>
              <label htmlFor="estado">Estado</label>
              <input id="estado" value="PENDIENTE" readOnly aria-readonly="true" className={entrada} style={estilo} />
            </div>

            <div>
              <label htmlFor="tarifa">Tarifa</label>
              <input id="tarifa" name="tarifa" type="number" min={1} max={9} defaultValue={1}
                className={entrada} style={estilo} />
            </div>

            <div className="al-span-2">
              <label htmlFor="descuento">Descuento general (%)</label>
              <input id="descuento" name="descuento" type="number" min={0} max={100} step="0.01"
                required defaultValue={0} className={entrada} style={estilo} />
            </div>
            <div className="al-span-2">
              <label htmlFor="formaPago">Forma de pago</label>
              <SelectorFormaPago id="formaPago" className={entrada} style={estilo} />
            </div>
          </div>
        </fieldset>

        <fieldset disabled={recuperando || enviando} className="al-new-document-notes">
          <legend>Observaciones del cliente</legend>
          <textarea id="observaciones" name="observaciones" rows={5} />
        </fieldset>

        <div className="al-new-document-actions">
          <button type="submit" disabled={enviando}
            className="al-command-primary disabled:opacity-50">
            {enviando ? 'Creando…' : recuperando ? 'Reintentar' : 'Aceptar y continuar'}
          </button>
          <button type="button" onClick={() => router.push('/dashboard/presupuestos')}
            className="al-command">
            Cerrar
          </button>
        </div>
      </form>
    </Shell>
  )
}
