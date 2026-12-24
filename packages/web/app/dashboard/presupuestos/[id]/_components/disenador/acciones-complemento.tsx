'use client'

import React from 'react'
import type { CampoComplemento } from '../use-borradores-cerramiento.ts'

/** «Aplicar» y «Quitar» de un complemento, en su misma fila. */
export function AccionesComplemento({ campo, nombre, pendiente, puesto, onAplicar, onQuitar }: {
  campo: CampoComplemento; nombre: string; pendiente: boolean; puesto: boolean
  onAplicar: () => void; onQuitar: (campo: CampoComplemento) => void
}) {
  return <>
    {pendiente && <button type="button" className="al-command-primary" onClick={onAplicar}
      aria-label={`Aplicar ${nombre}`}>Aplicar</button>}
    {puesto && <button type="button" className="al-command" onClick={() => onQuitar(campo)}>Quitar {nombre}</button>}
  </>
}
