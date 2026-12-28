'use client'

import React, { useEffect, useRef, type KeyboardEvent } from 'react'
import { accionDeTecla } from './teclado-salio-bien.ts'

interface Props {
  readonly fase: 'pregunta' | 'detalle'
  readonly problema: string
  readonly solucion: string
  readonly error: string | null
  readonly guardando: boolean
  readonly onSi: () => void
  readonly onNo: () => void
  readonly onProblema: (texto: string) => void
  readonly onSolucion: (texto: string) => void
  readonly onGuardar: () => void
}

export function ContenidoSalioBien(p: Props) {
  const primero = useRef<HTMLTextAreaElement>(null)
  const segundo = useRef<HTMLTextAreaElement>(null)
  useEffect(() => { if (p.fase === 'detalle') primero.current?.focus() }, [p.fase])
  const incompleto = !p.problema.trim()

  function teclear(campo: 'problema' | 'solucion', evento: KeyboardEvent) {
    if (evento.nativeEvent.isComposing) return
    const accion = accionDeTecla(campo, evento)
    if (!accion) return
    evento.preventDefault()
    if (accion === 'siguiente') segundo.current?.focus()
    else if (!incompleto && !p.guardando) p.onGuardar()
  }

  return <>
    {p.fase === 'detalle' && <div className="al-salio-bien-campos">
      <label>Qué ha salido mal
        <textarea ref={primero} rows={3} maxLength={4000} value={p.problema} disabled={p.guardando}
          onChange={e => p.onProblema(e.target.value)} onKeyDown={e => teclear('problema', e)} />
      </label>
      <label>Cómo sería lo correcto
        <textarea ref={segundo} rows={3} maxLength={4000} value={p.solucion} disabled={p.guardando}
          onChange={e => p.onSolucion(e.target.value)} onKeyDown={e => teclear('solucion', e)} />
      </label>
    </div>}
    {p.error && <p role="alert" className="al-precios-error">{p.error}</p>}
    <div className="al-aviso-acciones">
      {p.fase === 'pregunta' ? <>
        <button type="button" className="al-command-primary" data-foco-inicial disabled={p.guardando}
          onClick={p.onSi}>Sí</button>
        <button type="button" className="al-command" disabled={p.guardando} onClick={p.onNo}>No</button>
      </> : <button type="button" className="al-command-primary" disabled={p.guardando || incompleto}
        onClick={p.onGuardar}>Guardar</button>}
    </div>
  </>
}
