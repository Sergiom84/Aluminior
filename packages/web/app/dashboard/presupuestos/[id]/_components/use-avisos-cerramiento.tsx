'use client'

import React, { useRef, useState, type FormEvent, type ReactNode, type RefObject } from 'react'
import { avisosLegibles } from './avisos-legibles.ts'
import { AvisoCentral } from './aviso-central.tsx'
import { enfocarEdicion } from './foco-edicion.ts'

type Respuesta = { ok: true; mensaje?: string; incompleta?: boolean; pidePrecio?: boolean } |
  { ok: false; errores: Record<string, string[]>; mensaje?: string } | null

/** Mensajes de una respuesta que merecen parar al operador; los avisos de una línea valorada no. */
export function mensajesRespuesta(estado: Respuesta): string[] {
  if (!estado) return []
  if (estado.ok) return estado.incompleta && !estado.pidePrecio ? avisosLegibles(estado.mensaje) : []
  return [...new Set([estado.mensaje ?? '', ...Object.values(estado.errores).flat()])].filter(Boolean)
}

/**
 * Avisos centrados de los formularios de cerramiento: antes de enviar, lo que
 * impide guardar o dejaría la línea sin importe; después, lo que responde el servidor.
 */
export function useAvisosCerramiento({ estado, formulario, motivo, seriesMal }: {
  estado: Respuesta; formulario: RefObject<HTMLFormElement | null>
  motivo: string | null; seriesMal: readonly string[]
}): { revisar: (evento: FormEvent) => boolean; dialogo: ReactNode } {
  const [visto, setVisto] = useState<Respuesta>(null)
  const [previo, setPrevio] = useState<{ mensajes: readonly string[]; confirmable: boolean } | null>(null)
  const confirmado = useRef(false)

  const revisar = (evento: FormEvent) => {
    const omitir = confirmado.current
    confirmado.current = false
    const mensajes = motivo ? [motivo] : omitir ? [] : seriesMal
    if (!mensajes.length) return true
    evento.preventDefault()
    setPrevio({ mensajes, confirmable: !motivo })
    return false
  }

  const respuesta = estado === visto ? [] : mensajesRespuesta(estado)
  const dialogo = previo
    ? <AvisoCentral titulo="Faltan datos" mensajes={previo.mensajes} onCerrar={() => setPrevio(null)}>
        {previo.confirmable && <button type="button" className="al-command" onClick={() => {
          confirmado.current = true
          setPrevio(null)
          formulario.current?.requestSubmit()
        }}>Guardar sin importe</button>}
      </AvisoCentral>
    : respuesta.length > 0
      ? <AvisoCentral titulo={estado?.ok ? 'Línea guardada sin importe' : 'No se ha guardado'} mensajes={respuesta}
          onCerrar={() => {
            setVisto(estado)
            if (estado && !estado.ok) requestAnimationFrame(() => enfocarEdicion(estado, formulario.current))
          }} />
      : null
  return { revisar, dialogo }
}
