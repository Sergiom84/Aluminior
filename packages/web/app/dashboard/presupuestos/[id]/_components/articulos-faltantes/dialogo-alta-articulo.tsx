'use client'

import React, { useState, useTransition } from 'react'
import { DialogoDisenador } from '../disenador/dialogo-disenador.tsx'
import { leerPrecio } from '../precios-pendientes/dialogo-precios.tsx'
import { anadirArticuloFaltante } from '../../../_lib/articulos-faltantes-action.ts'
import type { ArticulosFaltantes, Faltante } from '../../../_lib/articulos-faltantes/index.ts'

/** Familia y unidad de partida según lo que pedía el motor. */
const PARTIDA: Record<Faltante['clase'], { familia: string; unidad: string }> = {
  junta: { familia: '002', unidad: 'ML' },
  junquillo: { familia: '001', unidad: 'ML' },
  vidrio: { familia: '050', unidad: 'M2' },
  artículo: { familia: '002', unidad: 'UD' },
}

export function DialogoAltaArticulo({ presupuestoId, tarifa, lineaId, faltante, familias, onCerrar }: {
  presupuestoId: string; tarifa: number; lineaId: string; faltante: Faltante
  familias: ArticulosFaltantes['familias']; onCerrar: () => void
}) {
  const partida = PARTIDA[faltante.clase]
  const [familia, setFamilia] = useState(familias.some((f) => f.codigo === partida.familia) ? partida.familia : '')
  const [nombre, setNombre] = useState('')
  const [unidad, setUnidad] = useState(partida.unidad)
  const [precio, setPrecio] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [guardando, iniciar] = useTransition()
  const valor = leerPrecio(precio)
  const completo = !!familia && !!nombre.trim() && valor !== null

  function guardar() {
    setError(null)
    if (!completo) { setError('Indica nombre, familia y un precio mayor que cero'); return }
    iniciar(async () => {
      const r = await anadirArticuloFaltante({ presupuestoId, lineaId, codigo: faltante.codigo,
        descripcion: nombre, familiaCodigo: familia, tipoMetraje: unidad, precio: valor })
      if (r.ok) onCerrar()
      else setError(r.mensaje)
    })
  }

  return (
    <DialogoDisenador titulo="Añadir un nuevo elemento" onCerrar={onCerrar} bloqueado={guardando}>
      <form className="al-precios-dialogo" onSubmit={(e) => { e.preventDefault(); guardar() }}>
        <div className="al-alta-campos">
          <label>Código<input className="cifra" value={faltante.codigo} readOnly /></label>
          <label>Nombre<input value={nombre} maxLength={300} data-foco-inicial onChange={(e) => setNombre(e.target.value)} /></label>
          <label>Familia
            <select value={familia} onChange={(e) => setFamilia(e.target.value)}>
              <option value="">Elegir</option>
              {familias.map((f) => <option key={f.codigo} value={f.codigo}>{f.codigo} · {f.descripcion}</option>)}
            </select>
          </label>
          <label>Unidad
            <select value={unidad} onChange={(e) => setUnidad(e.target.value)}>
              <option value="ML">Metro</option><option value="M2">Metro cuadrado</option><option value="UD">Unidad</option>
            </select>
          </label>
          <label>Precio, tarifa {tarifa}
            <input className="cifra" inputMode="decimal" placeholder="0,00" value={precio} onChange={(e) => setPrecio(e.target.value)} />
          </label>
        </div>
        {error && <p role="alert" className="al-precios-error">{error}</p>}
        <div className="al-precios-acciones">
          <button type="button" className="al-command" onClick={onCerrar} disabled={guardando}>Cancelar</button>
          <button type="submit" className="al-command-primary" disabled={guardando || !completo}>
            {guardando ? 'Guardando…' : 'Añadir elemento'}
          </button>
        </div>
      </form>
    </DialogoDisenador>
  )
}
