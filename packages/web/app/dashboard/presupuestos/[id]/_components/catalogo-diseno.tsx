'use client'

import React, { createContext, useContext, useMemo } from 'react'
import {
  registrarCatalogoDiseno, registrarEstructurasSinDibujo,
  type EstructuraSinDibujo, type PlantillaDiseno, type UsosCatalogo,
} from '@aluminior/core/estructuras'

const ContextoUsos = createContext<UsosCatalogo>({})

/** Usos por código en los presupuestos guardados; vacío fuera del presupuesto. */
export const useUsosCatalogo = () => useContext(ContextoUsos)

/**
 * Registra en el navegador el catálogo generado en el servidor antes de
 * pintar a sus hijos, que validan y dibujan por código de estructura.
 */
export function CatalogoDiseno({ plantillas, sinDibujo = [], usos = {}, children }: {
  plantillas: readonly PlantillaDiseno[]
  sinDibujo?: readonly EstructuraSinDibujo[]
  usos?: UsosCatalogo
  children: React.ReactNode
}) {
  useMemo(() => {
    registrarCatalogoDiseno(plantillas)
    registrarEstructurasSinDibujo(sinDibujo)
  }, [plantillas, sinDibujo])
  return <ContextoUsos.Provider value={usos}>{children}</ContextoUsos.Provider>
}
