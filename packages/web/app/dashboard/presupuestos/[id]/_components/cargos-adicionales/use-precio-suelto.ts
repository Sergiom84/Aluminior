'use client'
import { useEffect, useRef, useState, type RefObject } from 'react'
import { consultarPrecioSuelto, type VistaPrecio } from '../../../_lib/consultar-cargo-action.ts'

export interface ElementoFijo { codigo: string; acabadoCodigo: string | null; anchoMm: number | null; altoMm: number | null }

/** Consulta el precio con los cargos en pantalla. Sin `elemento` lee artículo, acabado y medidas del formulario. */
export function usePrecioSuelto(raiz: RefObject<HTMLElement | null>, presupuestoId: string, cargos: string, elemento?: ElementoFijo) {
  const [vista, setVista] = useState<VistaPrecio | null>(null)
  const turno = useRef(0)
  const fijo = elemento ? JSON.stringify(elemento) : null
  useEffect(() => {
    const formulario = raiz.current?.closest('form')
    let espera: ReturnType<typeof setTimeout> | undefined
    const pedir = () => {
      clearTimeout(espera)
      const propio = ++turno.current
      espera = setTimeout(async () => {
        const datos = formulario ? new FormData(formulario) : null
        const campo = (nombre: string) => String(datos?.get(nombre) ?? '') || null
        const e = fijo ? JSON.parse(fijo) as ElementoFijo : { codigo: campo('codigo'), acabadoCodigo: campo('acabadoCodigo'),
          anchoMm: campo('anchoMm'), altoMm: campo('altoMm') }
        const leida = await consultarPrecioSuelto({ ...e, presupuestoId, cargos }).catch(() => null)
        if (propio === turno.current) setVista(leida)
      }, 350)
    }
    pedir()
    if (!fijo) formulario?.addEventListener('input', pedir)
    return () => { clearTimeout(espera); turno.current++; formulario?.removeEventListener('input', pedir) }
  }, [raiz, presupuestoId, cargos, fijo])
  return vista
}
