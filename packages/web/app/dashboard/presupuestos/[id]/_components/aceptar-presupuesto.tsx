'use client'

import React, { useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { DialogoDisenador } from './disenador/dialogo-disenador.tsx'
import { indicarFacturacion } from '../../_lib/facturacion-action.ts'
import { usePreguntaSalida } from './salio-bien/pregunta-salida.tsx'
import { clicEnOtraPestana } from './salio-bien/teclado-salio-bien.ts'

const LISTADO = '/dashboard/presupuestos'
const OPCIONES = [{ valor: true, texto: 'Con factura' }, { valor: false, texto: 'Sin factura' }]

/** `Aceptar` pregunta si el presupuesto va con factura; sigue siendo un enlace al listado. */
export function AceptarPresupuesto({ presupuestoId, disponible, conFactura }: {
  presupuestoId: string; disponible: boolean; conFactura: boolean | null
}) {
  const router = useRouter()
  const preguntar = usePreguntaSalida()
  const [abierto, setAbierto] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [guardando, iniciar] = useTransition()

  const irAlListado = () => router.push(LISTADO)

  function elegir(valor: boolean) {
    setError(null)
    iniciar(async () => {
      const r = await indicarFacturacion({ presupuestoId, conFactura: valor })
      if (!r.ok) return setError(r.mensaje)
      setAbierto(false)
      if (!preguntar(irAlListado)) irAlListado()
    })
  }

  return <>
    <Link href={LISTADO} className="al-command-primary" onClick={(evento) => {
      if (!disponible) {
        if (!clicEnOtraPestana(evento) && preguntar(irAlListado)) evento.preventDefault()
        return
      }
      evento.preventDefault()
      setError(null)
      setAbierto(true)
    }}>Aceptar</Link>
    {abierto && (
      <DialogoDisenador titulo="Aceptar presupuesto" onCerrar={() => setAbierto(false)} bloqueado={guardando} compacto>
        {error && <p role="alert" className="al-precios-error">{error}</p>}
        <div className="al-aviso-acciones">
          {OPCIONES.map(({ valor, texto }) => (
            <button key={texto} type="button" className={conFactura === valor ? 'al-command-primary' : 'al-command'}
              aria-pressed={conFactura === valor} data-foco-inicial={conFactura === valor || undefined}
              disabled={guardando} onClick={() => elegir(valor)}>{texto}</button>
          ))}
        </div>
      </DialogoDisenador>
    )}
  </>
}
