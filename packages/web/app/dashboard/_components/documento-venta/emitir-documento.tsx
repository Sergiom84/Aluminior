'use client'

import { useEffect, useRef, useState, useTransition, type FormEvent, type KeyboardEvent } from 'react'
import { useRouter } from 'next/navigation'
import type { ResultadoEmision } from '../../../../lib/facturacion/index.ts'
import { SelectorCliente } from '../selector-cliente.tsx'

/** Botón que pide la fecha (y el cliente, si falta) y crea el documento siguiente. */
export function EmitirDocumento({ etiqueta, confirmar, rutaDestino, fechaInicial, fechaMinima, pedirCliente = false,
  aviso, nombreAccesible, accion }: {
  etiqueta: string
  /** Distingue botones iguales de una misma lista. */
  nombreAccesible?: string
  confirmar: string
  rutaDestino: string
  fechaInicial: string
  fechaMinima?: string
  pedirCliente?: boolean
  aviso?: string
  accion: (datos: { fecha: string; clienteCodigo?: string }) => Promise<ResultadoEmision>
}) {
  const router = useRouter()
  const boton = useRef<HTMLButtonElement>(null)
  const devolverFoco = useRef(false)
  const [abierto, setAbierto] = useState(false)
  const [mensaje, setMensaje] = useState<string | null>(null)
  const [enviando, iniciar] = useTransition()

  const cerrar = () => { devolverFoco.current = true; setAbierto(false); setMensaje(null) }
  useEffect(() => {
    if (abierto || !devolverFoco.current) return
    devolverFoco.current = false
    boton.current?.focus()
  }, [abierto])
  const enviar = (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    const datos = new FormData(evento.currentTarget)
    iniciar(async () => {
      try {
        const resultado = await accion({ fecha: String(datos.get('fecha') ?? ''),
          clienteCodigo: String(datos.get('clienteCodigo') ?? '') || undefined })
        if (resultado.ok) router.push(`${rutaDestino}/${resultado.id}`)
        else setMensaje(resultado.mensaje)
      } catch {
        // Repetir es seguro: un origen sólo admite un documento.
        setMensaje('No se pudo confirmar. Vuelve a intentarlo')
      }
    })
  }
  const onKeyDown = (evento: KeyboardEvent) => {
    if (evento.key === 'Escape' && !evento.defaultPrevented && !enviando) cerrar()
  }

  if (!abierto) {
    return <button ref={boton} type="button" className="al-command" aria-label={nombreAccesible}
      onClick={() => setAbierto(true)}>{etiqueta}</button>
  }
  return (
    <form className="al-confirm-inline" aria-label={nombreAccesible ?? etiqueta} onSubmit={enviar} onKeyDown={onKeyDown}>
      {pedirCliente && <SelectorCliente />}
      <label className="al-confirm-inline-texto">Fecha{' '}
        <input type="date" name="fecha" required autoFocus defaultValue={fechaInicial} min={fechaMinima}
          className="rounded-md border px-2 py-1 text-sm"
          style={{ background: 'var(--al-surface)', borderColor: 'var(--al-border-strong)' }} />
      </label>
      {aviso && <span className="text-xs" style={{ color: 'var(--al-warn)' }}>{aviso}</span>}
      <button type="submit" className="al-command-primary" disabled={enviando}>{enviando ? 'Creando…' : confirmar}</button>
      <button type="button" className="al-command" disabled={enviando} onClick={cerrar}>Cancelar</button>
      {mensaje && <span role="alert" className="text-xs" style={{ color: 'var(--al-error)' }}>{mensaje}</span>}
    </form>
  )
}
