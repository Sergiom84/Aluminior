import Link from 'next/link'
import type { ReactNode } from 'react'
import type { schema } from '@aluminior/db'
import { referenciaDocumento } from '@aluminior/core/facturacion'
import { fechaDocumento, importe } from './formato.ts'
import styles from './documento-venta.module.css'

type Cabecera = Omit<typeof schema.albaranes.$inferSelect, 'presupuestoId' | 'pedidoId'>
type Linea = Omit<typeof schema.albaranesLineas.$inferSelect, 'tipo' | 'albaranId' | 'lineaPresupuestoId' | 'lineaPedidoId'>
  & { tipo: schema.TipoLineaFactura }

const COLUMNAS = ['Artículo', 'Descripción', 'Referencia', 'Cdad.', 'Ancho(mm)', 'Alto(mm)', 'Precio', 'Dto', 'Total']

/** Ficha de sólo lectura, común a pedido, albarán y factura. */
export function FichaDocumentoVenta({ titulo, volver, documento: d, lineas, estado, acciones, origen, cobros }: {
  titulo: string; volver: string; documento: Cabecera; lineas: readonly Linea[]
  estado?: string; acciones?: ReactNode; origen: ReactNode; cobros: ReactNode
}) {
  const domicilio = [d.clienteDireccion, [d.clienteCp, d.clientePoblacion].filter(Boolean).join(' '),
    d.clienteProvincia].filter(Boolean).join(', ')
  const totales: [string, string][] = [
    ...(Number(d.descuentoPorc) ? [['Subtotal', d.subtotal],
      [`Descuento ${Number(d.descuentoPorc)}%`, `-${d.descuentoImporte}`]] as [string, string][] : []),
    ['Base imponible', d.baseImponible], [`IVA ${Number(d.tipoIva)}%`, d.cuotaIva]]
  return (
    <section className="al-document-window" aria-labelledby="titulo-documento">
      <header className="al-document-heading"><h2 id="titulo-documento">{titulo}</h2></header>
      <div className="al-commandbar" aria-label="Acciones del documento">
        <Link href={volver} className="al-command-primary">Cerrar</Link>
        {acciones}
        {estado && <span className="al-status">{estado}</span>}
      </div>
      <div className={`${styles.cabecera} al-ficha-meta`}>
        <span>Nº <strong className="cifra">{referenciaDocumento(d.serie, d.numero)}</strong></span>
        <span>Fecha {fechaDocumento(d.fecha)}</span>
        <span>Serie {d.serie}</span>
        <span>Tarifa {d.tarifa}</span>
        <span>{[d.clienteCodigo, d.clienteNombre].filter(Boolean).join(' · ')}</span>
        <span>NIF {d.clienteNif ?? '—'}</span>
        {domicilio && <span>{domicilio}</span>}
        {d.obra && <span>Obra: {d.obra}</span>}
        {d.formaPago && <span>Forma de pago: {d.formaPago}</span>}
        <span>{origen}</span>
      </div>
      <div className={`${styles.tabla} al-ficha-lines`} tabIndex={0} aria-label="Líneas del documento, tabla desplazable">
        <table className="text-sm">
          <thead><tr>{COLUMNAS.map((c, i) => <th key={c} className="border-b px-3 py-2.5 font-medium" style={{
            borderColor: 'var(--al-border)', color: 'var(--al-text-muted)', textAlign: i >= 3 ? 'right' : 'left' }}>{c}</th>)}</tr></thead>
          <tbody>{lineas.map(l => l.tipo === 'NOTA' ? (
            <tr key={l.id} className="border-b" style={{ borderColor: 'var(--al-border)' }}>
              <td /><td colSpan={8} className="px-3 py-2" style={{ color: 'var(--al-text-muted)' }}>{l.descripcion}</td>
            </tr>
          ) : (
            <tr key={l.id} className="border-b" style={{ borderColor: 'var(--al-border)' }}>
              <td className="px-3 py-2 font-mono text-[11px]">{l.codigo ?? '—'}</td>
              <td className={`${styles.descripcion} px-3 py-2`}>{l.descripcion}</td>
              <td className="px-3 py-2">{l.referencia ?? '—'}</td>
              <td className="cifra px-3 py-2">{Number(l.cantidad)}</td>
              <td className="cifra px-3 py-2">{l.anchoMm ?? '—'}</td>
              <td className="cifra px-3 py-2">{l.altoMm ?? '—'}</td>
              <td className="cifra px-3 py-2">{importe(l.precioUnitario)}
                {l.pvpManual && <div className="text-[10px]" style={{ color: 'var(--al-text-muted)' }}>PVP manual</div>}</td>
              <td className="cifra px-3 py-2">{Number(l.descuento)}</td>
              <td className="cifra px-3 py-2 font-medium">{importe(l.total)}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
      <div className="al-ficha-totals">
        <dl className="w-72 text-sm">
          {totales.map(([etiqueta, valor]) => <div key={etiqueta} className="flex justify-between py-1">
            <dt style={{ color: 'var(--al-text-muted)' }}>{etiqueta}</dt><dd className="cifra">{importe(valor)}</dd></div>)}
          <div className="mt-2 flex justify-between border-t pt-2 text-base font-semibold" style={{ borderColor: 'var(--al-border)' }}>
            <dt>Total</dt><dd className="cifra">{importe(d.total)}</dd></div>
        </dl>
      </div>
      {cobros}
    </section>
  )
}
