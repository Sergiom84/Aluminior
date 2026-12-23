import Link from 'next/link'
import { referenciaDocumento } from '@aluminior/core/facturacion'
import { fechaDocumento, importe } from './formato.ts'
import styles from './documento-venta.module.css'

export interface FilaDocumentoVenta {
  id: string; serie: string; numero: number; fecha: string; cliente: string; obra: string | null; total: string
  relacionado: { href: string; texto: string } | null
}

export function ListaDocumentosVenta({ titulo, ruta, columnaRelacion, vacio, filas }: {
  titulo: string; ruta: string; columnaRelacion: string; vacio: string; filas: readonly FilaDocumentoVenta[]
}) {
  return (
    <section className="al-document-window" aria-labelledby="titulo-lista">
      <header className="al-document-heading"><h2 id="titulo-lista">{titulo}</h2></header>
      {filas.length === 0
        ? <p className="px-4 py-12 text-center" style={{ color: 'var(--al-text-muted)' }}>{vacio}</p>
        : <div className={styles.tabla} tabIndex={0} aria-label={`${titulo}, tabla desplazable`}>
          <table className="text-sm">
            <thead><tr>{['Número', 'Fecha', 'Cliente', 'Obra', columnaRelacion, 'Total'].map(c =>
              <th key={c} className="border-b px-3 py-2.5 font-medium" style={{ borderColor: 'var(--al-border)',
                color: 'var(--al-text-muted)', textAlign: c === 'Total' ? 'right' : 'left' }}>{c}</th>)}</tr></thead>
            <tbody>{filas.map(f => <tr key={f.id} className="border-b" style={{ borderColor: 'var(--al-border)' }}>
              <td className="px-3 py-2 font-mono"><Link href={`${ruta}/${f.id}`} style={{ color: 'var(--al-accent)' }}>
                {referenciaDocumento(f.serie, f.numero)}</Link></td>
              <td className="px-3 py-2">{fechaDocumento(f.fecha)}</td>
              <td className="px-3 py-2">{f.cliente}</td>
              <td className="px-3 py-2">{f.obra ?? '—'}</td>
              <td className="px-3 py-2 font-mono">{f.relacionado
                ? <Link href={f.relacionado.href} style={{ color: 'var(--al-accent)' }}>{f.relacionado.texto}</Link> : '—'}</td>
              <td className="cifra px-3 py-2">{importe(f.total)}</td>
            </tr>)}</tbody>
          </table>
        </div>}
      <footer className="al-recordbar"><span>Número de registros: <strong className="font-mono">{filas.length}</strong></span></footer>
    </section>
  )
}
