'use client'

import { useEffect, useRef, useState, useTransition, type FormEvent } from 'react'
import { anadirLineaPedidoAction } from '../_lib/acciones.ts'

const campo = { background: 'var(--al-surface)', borderColor: 'var(--al-border-strong)' }
const entrada = 'rounded-md border px-2 py-1 text-sm'

/** Línea escrita a mano en un pedido que todavía no ha pasado a albarán. */
export function AnadirLinea({ pedidoId }: { pedidoId: string }) {
  const boton = useRef<HTMLButtonElement>(null)
  const devolverFoco = useRef(false)
  const [abierto, setAbierto] = useState(false)
  const [mensaje, setMensaje] = useState<string | null>(null)
  const [enviando, iniciar] = useTransition()

  useEffect(() => {
    if (abierto || enviando || !devolverFoco.current) return
    devolverFoco.current = false
    boton.current?.focus()
  }, [abierto, enviando])
  const cerrar = () => { devolverFoco.current = true; setAbierto(false); setMensaje(null) }
  const enviar = (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    const datos = new FormData(evento.currentTarget)
    const valor = (nombre: string) => String(datos.get(nombre) ?? '')
    iniciar(async () => {
      setMensaje(null)
      try {
        const resultado = await anadirLineaPedidoAction(pedidoId,
          { descripcion: valor('descripcion'), cantidad: valor('cantidad'), precio: valor('precio') })
        if (resultado.ok) cerrar()
        else setMensaje(resultado.mensaje)
      } catch {
        // Repetir a ciegas podría añadir la línea dos veces.
        setMensaje('No se pudo confirmar. Recarga la página y comprueba las líneas antes de repetir')
      }
    })
  }

  if (!abierto) {
    return <button ref={boton} type="button" className="al-command" onClick={() => setAbierto(true)}>Añadir línea</button>
  }
  return (
    <form className="al-confirm-inline" aria-label="Añadir línea al pedido" onSubmit={enviar}
      onKeyDown={e => { if (e.key === 'Escape' && !enviando) cerrar() }}>
      <label className="al-confirm-inline-texto">Descripción{' '}
        <input name="descripcion" required autoFocus maxLength={2000} autoComplete="off"
          className={`${entrada} w-72 max-w-full`} style={campo} /></label>
      <label className="al-confirm-inline-texto">Cdad.{' '}
        <input name="cantidad" required defaultValue="1" inputMode="decimal" autoComplete="off"
          className={`${entrada} cifra w-16`} style={campo} /></label>
      <label className="al-confirm-inline-texto">Precio{' '}
        <input name="precio" required inputMode="decimal" autoComplete="off"
          className={`${entrada} cifra w-28`} style={campo} /></label>
      <button type="submit" className="al-command-primary" disabled={enviando}>
        {enviando ? 'Guardando…' : 'Guardar línea'}</button>
      <button type="button" className="al-command" disabled={enviando} onClick={cerrar}>Cancelar</button>
      {mensaje && <span role="alert" className="text-xs" style={{ color: 'var(--al-error)' }}>{mensaje}</span>}
    </form>
  )
}
