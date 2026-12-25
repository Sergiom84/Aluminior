'use client'
import { useActionState, useCallback, useRef, useState } from 'react'
import { SelectorCliente } from '../../nuevo/selector-cliente'
import { SelectorFormaPago } from '../../nuevo/selector-forma-pago'
import { editarCabecera } from '../../_lib/editar-cabecera-action'
import type { EstadoEdicion } from '../../_lib/edicion/estado'
import { CampoEdicion, usarResultadoEdicion } from './campo-edicion'

export interface DatosCabeceraEdicion {
  presupuestoId: string; clienteCodigo: string | null; clienteNombre: string | null;
  potencialCodigo: string | null; nombreLibre: string | null; obraTexto: string | null;
  formaPago: string | null; observaciones: string | null
  descuento?: string | null
}

function FormularioCabecera({ datos: d, cerrar }: { datos: DatosCabeceraEdicion; cerrar: () => void }) {
  const [estado, accion, guardando] = useActionState<EstadoEdicion, FormData>(editarCabecera, null)
  const formulario = useRef<HTMLFormElement>(null)
  usarResultadoEdicion(estado, formulario, cerrar)
  const errores = estado && !estado.ok ? estado.errores : {}
  return <form ref={formulario} action={accion} aria-label="Editar cabecera" data-guardar-ficha
    className="mt-3 rounded-md border p-3" style={{ borderColor: 'var(--al-accent)' }}>
    <input type="hidden" name="presupuestoId" value={d.presupuestoId} />
    {d.potencialCodigo && <input type="hidden" name="potencialCodigo" value={d.potencialCodigo} />}
    {estado && !estado.ok && estado.mensaje && <p role="alert" tabIndex={-1} style={{ color: 'var(--al-error)' }}>{estado.mensaje}</p>}
    <div className="grid min-w-0 gap-3 sm:grid-cols-2">
      <SelectorCliente inicial={d.clienteCodigo ? { codigo: d.clienteCodigo, nombre: d.clienteNombre ?? d.clienteCodigo } : null}
        errores={errores.clienteCodigo} />
      <CampoEdicion id="editar-nombre" nombre="nombreLibre" etiqueta="Nombre" valor={d.nombreLibre} errores={errores.nombreLibre} largo={200} />
      <CampoEdicion id="editar-obra" nombre="obraTexto" etiqueta="Obra" valor={d.obraTexto} errores={errores.obraTexto} largo={200} />
      {d.descuento !== undefined && <div className="min-w-0">
        <label htmlFor="editar-descuento" className="mb-1 block text-sm">Descuento general (%)</label>
        <input id="editar-descuento" name="descuento" type="number" min="0" max="100" step="0.01"
          defaultValue={d.descuento ?? '0'} required className="cifra w-full min-w-0 rounded-md border px-3 py-2 text-sm"
          style={{ background: 'var(--al-surface)', borderColor: 'var(--al-border-strong)' }} />
        {errores.descuento?.map(mensaje => <p role="alert" key={mensaje}>{mensaje}</p>)}
      </div>}
      <div className="min-w-0">
        <label htmlFor="editar-pago" className="mb-1 block text-sm">Forma de pago</label>
        <SelectorFormaPago id="editar-pago" valor={d.formaPago} className="w-full min-w-0 rounded-md border px-3 py-2 text-sm"
          style={{ background: 'var(--al-surface)', borderColor: 'var(--al-border-strong)' }} />
      </div>
      <CampoEdicion id="editar-observaciones" nombre="observaciones" etiqueta="Observaciones" valor={d.observaciones} errores={errores.observaciones} largo={4000} area />
    </div>
    <div className="mt-3 flex flex-wrap gap-2">
      <button type="submit" disabled={guardando} aria-keyshortcuts="F9" title="Grabar datos (F9)" className="al-command-primary">{guardando ? 'Guardando…' : 'Guardar cambios'}</button>
      <button type="button" disabled={guardando} onClick={cerrar} className="al-command">Cancelar</button>
    </div>
  </form>
}

export function EditarCabecera({ datos }: { datos: DatosCabeceraEdicion }) {
  const [abierto, setAbierto] = useState(false)
  const boton = useRef<HTMLButtonElement>(null)
  const cerrar = useCallback(() => { setAbierto(false); requestAnimationFrame(() => boton.current?.focus()) }, [])
  return <div className="mt-3">
    <button ref={boton} type="button" className="al-command" aria-expanded={abierto}
      onClick={() => setAbierto(a => !a)}>Editar cabecera</button>
    {abierto && <FormularioCabecera datos={datos} cerrar={cerrar} />}
  </div>
}
