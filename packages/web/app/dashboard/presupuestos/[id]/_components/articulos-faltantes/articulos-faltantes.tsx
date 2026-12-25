'use client'

import React, { useState } from 'react'
import type { ArticulosFaltantes, Faltante } from '../../../_lib/articulos-faltantes/index.ts'
import { DialogoAltaArticulo } from './dialogo-alta-articulo.tsx'

export function textoFaltante({ clase, codigo }: Faltante): string {
  const nombre = { junta: 'la junta', junquillo: 'el junquillo', vidrio: 'el vidrio', artículo: 'el artículo' }[clase]
  return `falta ${nombre} ${codigo} en el catálogo`
}

export function BannerArticulosFaltantes({ presupuestoId, tarifa, datos, editable }: {
  presupuestoId: string; tarifa: number; datos: ArticulosFaltantes; editable: boolean
}) {
  const [abierto, setAbierto] = useState<{ lineaId: string; faltante: Faltante } | null>(null)
  if (!datos.lineas.length) return null
  return (
    <div className="al-precios-pendientes" role="status">
      {datos.lineas.flatMap((l) => l.faltantes.map((f) => (
        <p key={`${l.lineaId}|${f.codigo}`}>
          <span><span className="cifra">{l.articuloLinea}</span>: {textoFaltante(f)}</span>
          {editable && (
            <button type="button" className="al-command" onClick={() => setAbierto({ lineaId: l.lineaId, faltante: f })}>
              Añadir elemento
            </button>
          )}
        </p>
      )))}
      {abierto && <DialogoAltaArticulo presupuestoId={presupuestoId} tarifa={tarifa} lineaId={abierto.lineaId}
        faltante={abierto.faltante} familias={datos.familias} onCerrar={() => setAbierto(null)} />}
    </div>
  )
}
