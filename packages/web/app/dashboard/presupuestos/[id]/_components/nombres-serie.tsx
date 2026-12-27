'use client'

import React, { createContext, useContext, type ReactNode } from 'react'

const Nombres = createContext<Readonly<Record<string, string>>>({})

/** Nombre por el que el operador conoce cada serie, para los desplegables. */
export function NombresSerie({ nombres, children }: { nombres: Readonly<Record<string, string>>; children?: ReactNode }) {
  return <Nombres.Provider value={nombres}>{children}</Nombres.Provider>
}

/** `código · nombre`; solo el código si la serie no tiene nombre. */
export function useRotuloSerie(): (codigo: string) => string {
  const nombres = useContext(Nombres)
  return codigo => nombres[codigo] ? `${codigo} · ${nombres[codigo]}` : codigo
}
