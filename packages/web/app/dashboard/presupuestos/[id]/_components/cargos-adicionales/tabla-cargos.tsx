'use client'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { consultarCargo } from '../../../_lib/consultar-cargo-action.ts'
import { cargoVacio, serializarCargos, totalFilas, type CargoPantalla, type FilaCargos } from './filas-cargos.ts'
import { conFicha, FilasCargo, importe } from './filas-cargo.tsx'
import { usePrecioSuelto, type ElementoFijo } from './use-precio-suelto.ts'
import estilos from './cargos.module.css'

/** Pestaña `Cargos Adic.` de una persiana o mosquitera suelta. El campo oculto solo viaja si la tabla ha cambiado. */
export function TablaCargos({ presupuestoId, acabados, iniciales = [], errores, elemento, precioGuardado, onCambio }: {
  presupuestoId: string
  acabados: readonly { codigo: string; descripcion: string }[]
  iniciales?: readonly CargoPantalla[]
  errores?: string[]
  /** Línea ya guardada. En el alta se lee del formulario. */
  elemento?: ElementoFijo
  /** Precio por unidad de la línea guardada, para avisar si no sale de sus cargos. */
  precioGuardado?: string | null
  onCambio?: () => void
}) {
  const raiz = useRef<HTMLFieldSetElement>(null)
  const botonAnyadir = useRef<HTMLButtonElement>(null)
  const siguiente = useRef(iniciales.length)
  const enfocar = useRef<number | null>(null)
  const consultas = useRef(new Map<number, number>())
  const [filas, setFilas] = useState<FilaCargos[]>(() => iniciales.map((c, clave) => ({ ...c, clave, aviso: null })))
  const [original] = useState(() => serializarCargos(iniciales))
  const serie = serializarCargos(filas)
  const vista = usePrecioSuelto(raiz, presupuestoId, serie, elemento)
  const total = totalFilas(filas)
  const guardadoSinDesglose = precioGuardado != null && serie === original && vista?.precio != null
    && Number(vista.precio) !== Number(precioGuardado)

  useEffect(() => {
    if (enfocar.current === null) return
    raiz.current?.querySelector<HTMLInputElement>(`[data-cargo="${enfocar.current}"]`)?.focus()
    enfocar.current = null
  }, [filas])

  const cambiar = (clave: number, cambio: Partial<FilaCargos>) => {
    setFilas(actuales => actuales.map(f => f.clave === clave ? { ...f, ...cambio } : f))
    onCambio?.()
  }
  /** Carga ficha y tarifa. Con `Respetar PVP` el precio tecleado no se toca. */
  const consultar = async (fila: FilaCargos) => {
    const articuloCodigo = fila.articuloCodigo.trim()
    const turno = (consultas.current.get(fila.clave) ?? 0) + 1
    consultas.current.set(fila.clave, turno)
    if (!articuloCodigo) return
    const r = await consultarCargo({ presupuestoId, articuloCodigo, acabadoCodigo: fila.acabadoCodigo })
      .catch(() => ({ ok: false as const, mensaje: 'No se pudo consultar el artículo' }))
    if (consultas.current.get(fila.clave) !== turno) return
    setFilas(actuales => actuales.map(f => f.clave !== fila.clave ? f : r.ok
      ? { ...conFicha(f, r), aviso: null }
      : { ...f, descripcion: '', tipoMetraje: '', aviso: r.mensaje }))
  }
  const anyadir = () => {
    const clave = siguiente.current++
    enfocar.current = clave
    setFilas(actuales => [...actuales, { ...cargoVacio(), clave, aviso: null }])
  }
  const quitar = (clave: number) => {
    setFilas(actuales => actuales.filter(f => f.clave !== clave))
    onCambio?.()
    botonAnyadir.current?.focus()
  }
  /** Intro en una celda no envía la línea a medias. */
  const alIntro = (evento: KeyboardEvent) => {
    if (evento.key === 'Enter' && evento.target instanceof HTMLInputElement) evento.preventDefault()
  }

  return <fieldset ref={raiz} className={estilos.bloque} onKeyDown={alIntro}>
    <legend className={estilos.titulo}>Cargos Adic.</legend>
    {serie !== original && <input type="hidden" name="cargosAdicionales" value={serie} />}
    <FilasCargo filas={filas} acabados={acabados} onCambiar={cambiar} onConsultar={consultar} onQuitar={quitar} />
    {guardadoSinDesglose && <p role="status" className={estilos.aviso}>El precio guardado, {importe(precioGuardado)}, no sale de la tarifa
      y los cargos registrados ({importe(vista.precio)}). Se conserva mientras no cambies los cargos.</p>}
    {errores?.length ? <p role="alert" className={estilos.aviso}>{errores.join('. ')}</p> : null}
    <div className={estilos.pie}>
      <button ref={botonAnyadir} type="button" className="al-command" onClick={anyadir}>Añadir cargo</button>
      <dl className={estilos.resumen} aria-live="polite">
        {vista?.base != null && <div><dt>Sin cargos</dt><dd className="cifra">{importe(vista.base)}</dd></div>}
        <div><dt>Total Cargos</dt><dd className="cifra">{importe(total)}</dd></div>
        {vista?.comisionPorc != null && Number(vista.comisionPorc) !== 0 &&
          <div><dt>Comisión</dt><dd className="cifra">{Number(vista.comisionPorc).toLocaleString('es-ES')} %</dd></div>}
        {vista?.base != null && <div><dt>Precio / ud.</dt><dd className="cifra"><strong>{importe(vista.precio)}</strong></dd></div>}
      </dl>
    </div>
  </fieldset>
}
