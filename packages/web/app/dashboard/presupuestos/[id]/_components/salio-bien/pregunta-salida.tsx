'use client'

import React, { createContext, useContext, useRef, useState, useTransition, type ReactNode } from 'react'
import { DialogoDisenador } from '../disenador/dialogo-disenador.tsx'
import { responderSalioBien } from '../../../_lib/respuesta-operador-action.ts'
import { ContenidoSalioBien } from './contenido-salio-bien.tsx'

/** Devuelve true si abre la pregunta: quien llama no debe navegar todavía. */
type Preguntar = (despues?: () => void) => boolean

const Contexto = createContext<Preguntar>(() => false)
export const usePreguntaSalida = () => useContext(Contexto)

/** «¿Ha salido bien?» al terminar el presupuesto. Si se descarta sin escribir, no insiste en esta visita. */
export function PreguntaSalida({ presupuestoId, pendiente, children }: {
  presupuestoId: string; pendiente: boolean; children: ReactNode
}) {
  const [abierta, setAbierta] = useState(false)
  const [fase, setFase] = useState<'pregunta' | 'detalle'>('pregunta')
  const [problema, setProblema] = useState('')
  const [solucion, setSolucion] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [guardando, iniciar] = useTransition()
  const hecha = useRef(false)
  const continuacion = useRef<(() => void) | undefined>(undefined)

  const preguntar: Preguntar = (despues) => {
    if (!pendiente || hecha.current) return false
    continuacion.current = despues
    setError(null)
    setAbierta(true)
    return true
  }

  function descartar() {
    if (!problema.trim() && !solucion.trim()) hecha.current = true
    setAbierta(false)
  }

  function guardar(correcto: boolean) {
    setError(null)
    iniciar(async () => {
      try {
        const r = await responderSalioBien({ presupuestoId, correcto, problema, solucion })
        if (!r.ok) return setError(r.mensaje)
        hecha.current = true
        setAbierta(false)
        continuacion.current?.()
      } catch {
        setError('No se pudo guardar. Vuelve a intentarlo.')
      }
    })
  }

  return <Contexto.Provider value={preguntar}>
    {children}
    {abierta && <DialogoDisenador titulo="¿Ha salido bien?" onCerrar={descartar} bloqueado={guardando} compacto>
      <ContenidoSalioBien fase={fase} problema={problema} solucion={solucion} error={error} guardando={guardando}
        onSi={() => guardar(true)} onNo={() => setFase('detalle')} onProblema={setProblema}
        onSolucion={setSolucion} onGuardar={() => guardar(false)} />
    </DialogoDisenador>}
  </Contexto.Provider>
}
