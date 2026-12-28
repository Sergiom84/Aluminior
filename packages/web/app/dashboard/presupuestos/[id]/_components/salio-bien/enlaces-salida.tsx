'use client'

import React, { type MouseEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { usePreguntaSalida } from './pregunta-salida.tsx'
import { clicEnOtraPestana } from './teclado-salio-bien.ts'

const LISTADO = '/dashboard/presupuestos'

export function EnlaceCerrar() {
  const router = useRouter()
  const preguntar = usePreguntaSalida()
  return <Link href={LISTADO} className="al-command" onClick={(evento: MouseEvent) => {
    if (!clicEnOtraPestana(evento) && preguntar(() => router.push(LISTADO))) evento.preventDefault()
  }}>Cerrar</Link>
}

/** El PDF se abre en su pestaña como siempre; la pregunta espera en la ficha. */
export function EnlaceEmitir({ presupuestoId, className }: { presupuestoId: string; className: string }) {
  const preguntar = usePreguntaSalida()
  return <a href={`${LISTADO}/${presupuestoId}/pdf`} target="_blank" rel="noopener" className={className}
    onClick={() => { preguntar() }}>Emitir</a>
}
