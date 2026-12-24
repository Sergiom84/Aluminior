'use client'

import React, { type ReactNode } from 'react'
import { DialogoDisenador } from './disenador/dialogo-disenador.tsx'

/** Aviso en mitad de la pantalla: lo que falta no puede quedar fuera de la vista. */
export function AvisoCentral({ titulo, mensajes, onCerrar, children }: {
  titulo: string; mensajes: readonly string[]; onCerrar: () => void
  /** Acciones además de Aceptar. */
  children?: ReactNode
}) {
  return <DialogoDisenador titulo={titulo} onCerrar={onCerrar} compacto>
    <div role="alert" className="al-aviso-mensajes">
      {mensajes.map(mensaje => <p key={mensaje}>{mensaje}</p>)}
    </div>
    <div className="al-aviso-acciones">
      {children}
      <button type="button" className="al-command-primary" data-foco-inicial onClick={onCerrar}>Aceptar</button>
    </div>
  </DialogoDisenador>
}
