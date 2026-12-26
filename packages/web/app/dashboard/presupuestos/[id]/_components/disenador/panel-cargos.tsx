'use client'

import React, { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import {
  asignarCargosModulo, cargosDelConjunto, MAXIMO_CARGOS, type CargoModulo, type ConfiguracionCerramiento, type ModuloCerramiento,
} from '@aluminior/core/estructuras'
import { consultarCargo } from '../../../_lib/consultar-cargo-action.ts'
import { conFicha, FilasCargo, importe } from '../cargos-adicionales/filas-cargo.tsx'
import { cargoVacio, totalFilas } from '../cargos-adicionales/filas-cargos.ts'
import estilos from '../cargos-adicionales/cargos.module.css'
import type { AcabadoCatalogo } from './acabados-elemento.tsx'
import { entradasCerramiento } from './lista-elementos.tsx'

type Cambio = (actual: ConfiguracionCerramiento) => ConfiguracionCerramiento

/** Pestaña `Cargos Adic.` del elemento seleccionado. Los cargos viven en el elemento y se deshacen con él. */
export function PanelCargos({ presupuestoId, configuracion, modulo, acabados, onEditar, onCompletar }: {
  presupuestoId: string
  configuracion: ConfiguracionCerramiento
  modulo: ModuloCerramiento
  acabados: readonly AcabadoCatalogo[]
  onEditar: (cambio: Cambio, grupo?: string) => void
  onCompletar: (cambio: Cambio) => void
}) {
  const raiz = useRef<HTMLDivElement>(null)
  const botonAnyadir = useRef<HTMLButtonElement>(null)
  const enfocar = useRef<number | null>(null)
  const [aviso, setAviso] = useState<{ indice: number; codigo: string; mensaje: string } | null>(null)
  const cargos = modulo.cargos ?? []

  useEffect(() => {
    if (enfocar.current === null) return
    raiz.current?.querySelector<HTMLInputElement>(`[data-cargo="${enfocar.current}"]`)?.focus()
    enfocar.current = null
  }, [modulo.cargos])

  /** Siempre sobre lo último registrado: la consulta de una fila no pisa lo tecleado en otra. */
  const con = (cambiar: (actuales: readonly CargoModulo[]) => readonly CargoModulo[]): Cambio => actual =>
    asignarCargosModulo(actual, modulo.id, cambiar(actual.modulos.find(m => m.id === modulo.id)?.cargos ?? []))
  const enFila = (indice: number, cambiar: (cargo: CargoModulo) => CargoModulo) =>
    con(actuales => actuales.map((cargo, i) => i === indice ? cambiar(cargo) : cargo))

  const consultar = async (indice: number, fila: CargoModulo) => {
    const codigo = fila.articuloCodigo.trim()
    if (!codigo) return
    const r = await consultarCargo({ presupuestoId, articuloCodigo: codigo, acabadoCodigo: fila.acabadoCodigo })
      .catch(() => ({ ok: false as const, mensaje: 'No se pudo consultar el artículo' }))
    if (!r.ok) { setAviso({ indice, codigo, mensaje: r.mensaje }); return }
    setAviso(null)
    // Si entretanto la fila cambió de artículo o de acabado, esta respuesta ya no es la suya.
    onCompletar(enFila(indice, cargo => cargo.articuloCodigo.trim() === codigo && cargo.acabadoCodigo === fila.acabadoCodigo
      ? conFicha(cargo, r) : cargo))
  }
  const anyadir = () => {
    enfocar.current = cargos.length
    onEditar(con(actuales => [...actuales, cargoVacio()]))
  }
  const quitar = (indice: number) => {
    setAviso(null)
    onEditar(con(actuales => actuales.filter((_, i) => i !== indice)))
    botonAnyadir.current?.focus()
  }
  /** Intro en una celda no envía la línea a medias. */
  const alIntro = (evento: KeyboardEvent) => {
    if (evento.key === 'Enter' && evento.target instanceof HTMLInputElement) evento.preventDefault()
  }

  const indiceElemento = entradasCerramiento(configuracion).find(e => e.id === modulo.id)!.indice
  const filas = cargos.map((cargo, clave) => ({ ...cargo, clave,
    aviso: aviso?.indice === clave && aviso.codigo === cargo.articuloCodigo.trim() ? aviso.mensaje : null }))
  return (
    <div ref={raiz} id="panel-cargos" role="group" aria-label={`Cargos adicionales del elemento ${indiceElemento}`}
      className={estilos.bloque} onKeyDown={alIntro}>
      <div className={estilos.titulo}>Cargos Adic. · {indiceElemento} · {modulo.estructuraCodigo}</div>
      <FilasCargo filas={filas} acabados={acabados} onQuitar={quitar}
        onCambiar={(indice, cambio) => onEditar(enFila(indice, cargo => ({ ...cargo, ...cambio })),
          `cargos:${modulo.id}:${indice}:${Object.keys(cambio)[0]}`)}
        onConsultar={({ clave, aviso: _aviso, ...fila }) => void consultar(clave, fila)} />
      <div className={estilos.pie}>
        <button ref={botonAnyadir} type="button" className="al-command" disabled={cargos.length >= MAXIMO_CARGOS}
          onClick={anyadir}>Añadir cargo</button>
        <dl className={estilos.resumen} aria-live="polite">
          <div><dt>Total Cargos</dt><dd className="cifra"><strong>{importe(totalFilas(cargos))}</strong></dd></div>
          {configuracion.modulos.length > 1 && <div><dt>Total Cargos del conjunto</dt>
            <dd className="cifra"><strong>{importe(totalFilas(cargosDelConjunto(configuracion)))}</strong></dd></div>}
        </dl>
      </div>
    </div>
  )
}
