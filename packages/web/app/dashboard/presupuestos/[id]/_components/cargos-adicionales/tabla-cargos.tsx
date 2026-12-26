'use client'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { consultarCargo } from '../../../_lib/consultar-cargo-action.ts'
import { eur } from '../../../../../../lib/formato-importe.ts'
import { calcularFila, cargoVacio, serializarCargos, totalFilas, type CargoPantalla, type FilaCargos } from './filas-cargos.ts'
import { usePrecioSuelto, type ElementoFijo } from './use-precio-suelto.ts'
import estilos from './cargos.module.css'

const UNIDAD: Record<string, string> = { ML: 'm', M2: 'm²', UD: 'ud' }
const importe = (valor: string | null) => valor === null ? 'sin valorar' : eur.format(Number(valor))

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
      ? { ...f, descripcion: r.descripcion, tipoMetraje: r.tipoMetraje, regla: r.regla, aviso: null,
          precio: f.respetarPrecio ? f.precio : r.precio === null ? '' : String(Number(r.precio)) }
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
    {filas.length > 0 && <div className={estilos.marco} tabIndex={0} role="group" aria-label="Cargos adicionales, tabla desplazable">
      <table className={estilos.tabla}>
        <thead><tr>
          {['Artículo', 'Acabado', 'Cdad.', 'Ancho (mm)', 'Alto (mm)', 'Metraje', 'Precio', 'Respetar PVP', 'Total', ''].map((t, i) =>
            <th key={t} scope="col" className={i > 1 ? estilos.num : undefined}>{t}</th>)}
        </tr></thead>
        <tbody>{filas.map((f, indice) => {
          const calculo = calcularFila(f)
          const nombre = (campo: string) => `${campo}, cargo ${indice + 1}`
          const cifra = (campo: 'cantidad' | 'anchoMm' | 'largoMm', etiqueta: string) => <td>
            <input type="number" min={0} step="0.01" className="cifra" aria-label={nombre(etiqueta)} value={f[campo]}
              onChange={e => cambiar(f.clave, { [campo]: e.target.value })} /></td>
          return <tr key={f.clave}>
            <td className={estilos.articulo}>
              <input data-cargo={f.clave} aria-label={nombre('Artículo')} value={f.articuloCodigo} maxLength={40}
                aria-invalid={f.aviso ? true : undefined} autoComplete="off" spellCheck={false}
                onChange={e => cambiar(f.clave, { articuloCodigo: e.target.value.toUpperCase(), tipoMetraje: '', descripcion: '' })}
                onBlur={() => { if (!f.tipoMetraje) void consultar(f) }}
                onKeyDown={e => { if (e.key === 'Enter' && !f.tipoMetraje) void consultar(f) }} />
              {f.descripcion && <span className={estilos.detalle}>{f.descripcion}</span>}
              {f.aviso && <span role="alert" className={estilos.aviso}>{f.aviso}</span>}
            </td>
            <td><select aria-label={nombre('Acabado')} value={f.acabadoCodigo} onChange={e => {
              cambiar(f.clave, { acabadoCodigo: e.target.value })
              void consultar({ ...f, acabadoCodigo: e.target.value })
            }}>
              <option value="">Genérico</option>
              {acabados.map(a => <option key={a.codigo} value={a.codigo}>{a.codigo} · {a.descripcion}</option>)}
            </select></td>
            {cifra('cantidad', 'Cdad.')}{cifra('anchoMm', 'Ancho (mm)')}{cifra('largoMm', 'Alto (mm)')}
            <td className={`cifra ${estilos.num}`}>{calculo.metraje === null ? '—'
              : `${Number(calculo.metraje).toLocaleString('es-ES', { minimumFractionDigits: 3 })} ${UNIDAD[f.tipoMetraje] ?? ''}`}</td>
            <td><input type="number" min={0} step="0.0001" className="cifra" aria-label={nombre('Precio')} value={f.precio}
              onChange={e => cambiar(f.clave, { precio: e.target.value, respetarPrecio: e.target.value !== '' })} /></td>
            <td className={estilos.num}><input type="checkbox" aria-label={nombre('Respetar PVP')} checked={f.respetarPrecio}
              onChange={e => {
                cambiar(f.clave, { respetarPrecio: e.target.checked })
                if (!e.target.checked) void consultar({ ...f, respetarPrecio: false })
              }} /></td>
            <td className={`cifra ${estilos.num}`}>{f.tipoMetraje ? importe(calculo.total) : '—'}</td>
            <td><button type="button" className="al-command" aria-label={`Quitar cargo ${indice + 1}`}
              onClick={() => quitar(f.clave)}>Quitar</button></td>
          </tr>
        })}</tbody>
      </table>
    </div>}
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
