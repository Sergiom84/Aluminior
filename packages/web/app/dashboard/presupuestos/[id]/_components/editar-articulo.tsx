'use client'
import { useActionState, useEffect, useRef, useState } from 'react'
import { editarArticulo } from '../../_lib/editar-articulo-action'
import type { EstadoEdicion } from '../../_lib/edicion/estado'
import { CampoEdicion, usarResultadoEdicion } from './campo-edicion'
import { TablaCargos } from './cargos-adicionales/tabla-cargos'
import type { CargoPantalla } from './cargos-adicionales/filas-cargos'
import type { ElementoFijo } from './cargos-adicionales/use-precio-suelto'
import styles from '../presupuesto-movil.module.css'

export function EditarArticulo({ presupuestoId, lineaId, cantidad, referencia, onCancelar, revalorable = false, pendientePrecio = false, cargos }: {
  presupuestoId: string; lineaId: string; cantidad: string; referencia: string | null; onCancelar: () => void
  revalorable?: boolean; pendientePrecio?: boolean
  /** Solo en persianas y mosquiteras sueltas sin PVP manual. */
  cargos?: { iniciales: CargoPantalla[]; elemento: ElementoFijo; precioGuardado: string | null; acabados: { codigo: string; descripcion: string }[] }
}) {
  const [estado, accion, guardando] = useActionState<EstadoEdicion, FormData>(editarArticulo, null)
  const formulario = useRef<HTMLFormElement>(null)
  usarResultadoEdicion(estado, formulario, onCancelar)
  const errores = estado && !estado.ok ? estado.errores : {}
  // La confirmación vale para el importe anunciado: si después se tocan los cargos, se vuelve a preguntar.
  const [confirmable, setConfirmable] = useState(false)
  useEffect(() => setConfirmable(Boolean(estado && !estado.ok && estado.confirmar)), [estado])
  return <form ref={formulario} action={accion} aria-label="Editar artículo"
    className={`${styles.editorForm} rounded-md border p-4`} style={{ borderColor: 'var(--al-accent)' }}>
    <input type="hidden" name="presupuestoId" value={presupuestoId} />
    <input type="hidden" name="lineaId" value={lineaId} />
    {estado && !estado.ok && estado.mensaje && <p role="alert" tabIndex={-1} style={{ color: 'var(--al-error)' }}>{estado.mensaje}</p>}
    <div className="grid gap-3 sm:grid-cols-2">
      <CampoEdicion id={`cantidad-${lineaId}`} nombre="cantidad" etiqueta="Cantidad" valor={cantidad} errores={errores.cantidad} cantidad />
      <CampoEdicion id={`referencia-${lineaId}`} nombre="referencia" etiqueta="Ubicación" valor={referencia} errores={errores.referencia} largo={60} />
      {pendientePrecio && <label>PVP manual (€ por unidad)
        <input type="number" name="precioUnitarioManual" min="0.01" step="0.01" placeholder="Sin importe manual"
          className="cifra w-full rounded-md border px-3 py-2 text-sm" />
      </label>}
      {cargos && <TablaCargos presupuestoId={presupuestoId} acabados={cargos.acabados} iniciales={cargos.iniciales}
        elemento={cargos.elemento} precioGuardado={cargos.precioGuardado} errores={errores.cargosAdicionales} onCambio={() => setConfirmable(false)} />}
    </div>
    <div className="mt-3 flex flex-wrap gap-2">
      <button type="submit" disabled={guardando} className="al-command-primary">{guardando ? 'Guardando…' : 'Guardar cambios'}</button>
      {confirmable && <button type="submit" name="confirmarRecalculo" value="si" disabled={guardando} className="al-command">Recalcular el precio</button>}
      {revalorable && <button type="submit" name="revalorar" value="si" disabled={guardando} className="al-command">Revalorar artículo</button>}
      {pendientePrecio && <button type="submit" name="revalorar" value="manual" disabled={guardando} className="al-command">Guardar PVP manual</button>}
      <button type="button" disabled={guardando} onClick={onCancelar} className="al-command">Cancelar</button>
    </div>
  </form>
}
