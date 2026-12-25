'use client'

import React, { useState } from 'react'
import { dependientesModulo, esModuloRaiz, type ConfiguracionCerramiento, type ModuloCerramiento } from '@aluminior/core/estructuras'
import type { CampoComplemento } from '../use-borradores-cerramiento.ts'
import { DialogoDisenador } from './dialogo-disenador.tsx'

/** Complementos que lleva montados un elemento, con el nombre que ve el operador. */
export function complementosMontados(modulo: ModuloCerramiento): { campo: CampoComplemento; nombre: string }[] {
  return [
    ...(modulo.compacto ? [{ campo: 'compacto' as const, nombre: `el compacto ${modulo.compacto.estructuraCodigo}` }] : []),
    ...(modulo.tuboSuperior ? [{ campo: 'tuboSuperior' as const, nombre: 'el tubo superior' }] : []),
    ...(modulo.mosquitera ? [{ campo: 'mosquitera' as const, nombre: `la mosquitera ${modulo.mosquitera.estructuraCodigo}` }] : []),
    ...(modulo.tapajuntas ? [{ campo: 'tapajuntas' as const, nombre: `el tapajuntas ${modulo.tapajuntas.estructuraCodigo}` }] : []),
  ]
}

export function DialogoEliminar({ modulo, dependientes, onQuitar, onEliminar, onCerrar }: {
  modulo: ModuloCerramiento; dependientes: number
  onQuitar: (campo: CampoComplemento) => void; onEliminar: () => void; onCerrar: () => void
}) {
  const montados = complementosMontados(modulo)
  return <DialogoDisenador titulo={`Eliminar elemento ${modulo.estructuraCodigo}`} onCerrar={onCerrar} compacto>
    <p>{modulo.estructuraCodigo} de {modulo.anchoMm} x {modulo.altoMm}
      {montados.length > 0 && `, con ${montados.map(m => m.nombre).join(' y ')}`}</p>
    <div className="al-dialogo-opciones">
      {montados.map(({ campo, nombre }) => <button key={campo} type="button" className="al-command"
        onClick={() => { onQuitar(campo); onCerrar() }}>Quitar solo {nombre}</button>)}
      <button type="button" className="al-command al-command-danger" onClick={() => { onEliminar(); onCerrar() }}>
        Eliminar el elemento completo{dependientes > 0 &&
          ` y ${dependientes} ${dependientes === 1 ? 'elemento que depende' : 'elementos que dependen'} de él`}
      </button>
      <button type="button" className="al-command" data-foco-inicial onClick={onCerrar}>Cancelar</button>
    </div>
  </DialogoDisenador>
}

/** Pregunta antes de borrar y ofrece quitar solo el complemento, que es lo que se confundía con la ventana. */
export function useEliminarElemento({ configuracion, modulo, onQuitar, onEliminar }: {
  configuracion: ConfiguracionCerramiento | null; modulo: ModuloCerramiento | null
  onQuitar: (id: string, campo: CampoComplemento) => void; onEliminar: (id: string) => void
}) {
  const [abierto, setAbierto] = useState(false)
  const dialogo = abierto && configuracion && modulo
    ? <DialogoEliminar modulo={modulo} dependientes={esModuloRaiz(configuracion, modulo.id) ? 0
        : dependientesModulo(configuracion, modulo.id).length}
        onQuitar={campo => onQuitar(modulo.id, campo)} onEliminar={() => onEliminar(modulo.id)}
        onCerrar={() => setAbierto(false)} />
    : null
  return { abrir: () => setAbierto(true), dialogo }
}
