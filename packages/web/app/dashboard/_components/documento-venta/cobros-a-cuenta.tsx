'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, useTransition, type FormEvent } from 'react'
import { referenciaDocumento } from '@aluminior/core/facturacion'
import type { DocumentoCobro, ResultadoCobro } from '../../../../lib/facturacion/index.ts'
import { facturarAnticipoAction } from '../../facturas/_lib/acciones.ts'
import { EmitirDocumento } from './emitir-documento.tsx'
import { apuntarCobroAction, eliminarCobroAction } from './acciones-cobro.ts'
import { fechaDocumento, importe } from './formato.ts'
import styles from './documento-venta.module.css'

interface Cobro {
  id: string; fecha: string; importe: string; copiado: boolean
  anticipo: { id: string; serie: string; numero: number } | null; facturable: boolean
}

const campo = { background: 'var(--al-surface)', borderColor: 'var(--al-border-strong)' }

export function CobrosACuenta({ documento, cobros, recibido, vencimiento, editable, sinCliente, fechaInicial }: {
  documento: DocumentoCobro; cobros: readonly Cobro[]; recibido: string
  vencimiento: { fecha: string; importe: string } | null; editable: boolean; sinCliente: boolean; fechaInicial: string
}) {
  const boton = useRef<HTMLButtonElement>(null)
  const devolverFoco = useRef(false)
  const [abierto, setAbierto] = useState(false)
  const [porEliminar, setPorEliminar] = useState<string | null>(null)
  const [mensaje, setMensaje] = useState<string | null>(null)
  const [enviando, iniciar] = useTransition()

  useEffect(() => {
    // Mientras envía, el botón sigue desactivado y no puede recibir el foco.
    if (abierto || porEliminar || enviando || !devolverFoco.current) return
    devolverFoco.current = false
    boton.current?.focus()
  }, [abierto, porEliminar, enviando])
  const cerrar = () => { devolverFoco.current = true; setAbierto(false); setPorEliminar(null); setMensaje(null) }

  const ejecutar = (accion: () => Promise<ResultadoCobro>) => iniciar(async () => {
    setMensaje(null)
    try {
      const resultado = await accion()
      if (resultado.ok) cerrar()
      else setMensaje(resultado.mensaje)
    } catch {
      // Repetir a ciegas podría apuntar dos veces el mismo dinero.
      setMensaje('No se pudo confirmar. Recarga la página y comprueba los cobros antes de repetir')
    }
  })
  const enviar = (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    const datos = new FormData(evento.currentTarget)
    ejecutar(() => apuntarCobroAction(documento,
      { fecha: String(datos.get('fecha') ?? ''), importe: String(datos.get('importe') ?? '') }))
  }

  return (
    <section className={styles.cobros} aria-labelledby="titulo-cobros"
      onKeyDown={e => { if (e.key === 'Escape' && (abierto || porEliminar) && !enviando) cerrar() }}>
      <h3 id="titulo-cobros" className="text-sm font-semibold">Cobros a Cuenta</h3>
      {cobros.length > 0 && <ul className={`${styles.listaCobros} text-sm`}>{cobros.map(c => (
        <li key={c.id}>
          <span className="cifra">{fechaDocumento(c.fecha)}</span>
          <span className="cifra">{importe(c.importe)}</span>
          {c.anticipo && <Link href={`/dashboard/facturas/${c.anticipo.id}`} style={{ color: 'var(--al-accent)' }}>
            Factura {referenciaDocumento(c.anticipo.serie, c.anticipo.numero)}</Link>}
          {c.facturable && <EmitirDocumento etiqueta="Facturar anticipo" confirmar="Emitir factura"
            nombreAccesible={`Facturar anticipo de ${importe(c.importe)} del ${fechaDocumento(c.fecha)}`}
            rutaDestino="/dashboard/facturas" fechaInicial={fechaInicial} pedirCliente={sinCliente}
            accion={datos => facturarAnticipoAction(c.id, datos)} />}
          {editable && !c.copiado && !c.anticipo && (porEliminar === c.id
            ? <span className={styles.accionesCobro}>
                <button type="button" className="al-command" disabled={enviando} autoFocus
                  onClick={() => ejecutar(() => eliminarCobroAction(documento, c.id))}>Confirmar</button>
                <button type="button" className="al-command" disabled={enviando} onClick={cerrar}>Cancelar</button>
              </span>
            : <button type="button" className="al-command" disabled={enviando}
                aria-label={`Eliminar cobro de ${importe(c.importe)} del ${fechaDocumento(c.fecha)}`}
                onClick={() => { setAbierto(false); setMensaje(null); setPorEliminar(c.id) }}>Eliminar</button>)}
        </li>))}</ul>}
      {editable && (abierto
        ? <form className="al-confirm-inline" aria-label="Añadir cobro a cuenta" onSubmit={enviar}>
            <label className="al-confirm-inline-texto">Fecha{' '}
              <input type="date" name="fecha" required defaultValue={fechaInicial}
                className="rounded-md border px-2 py-1 text-sm" style={campo} /></label>
            <label className="al-confirm-inline-texto">Importe{' '}
              <input name="importe" required autoFocus inputMode="decimal" autoComplete="off"
                className="cifra w-28 rounded-md border px-2 py-1 text-sm" style={campo} /></label>
            <button type="submit" className="al-command-primary" disabled={enviando}>
              {enviando ? 'Guardando…' : 'Guardar cobro'}</button>
            <button type="button" className="al-command" disabled={enviando} onClick={cerrar}>Cancelar</button>
          </form>
        : <button ref={boton} type="button" className="al-command" disabled={enviando}
            onClick={() => { setPorEliminar(null); setMensaje(null); setAbierto(true) }}>Añadir cobro</button>)}
      {mensaje && <p role="alert" className="text-xs" style={{ color: 'var(--al-error)' }}>{mensaje}</p>}
      <dl className="text-sm">
        <div><dt>Recibido a Cuenta</dt><dd className="cifra">{importe(recibido)}</dd></div>
        {vencimiento && <div><dt>Vencimiento {fechaDocumento(vencimiento.fecha)}</dt>
          <dd className="cifra font-semibold">{importe(vencimiento.importe)}</dd></div>}
      </dl>
    </section>
  )
}
