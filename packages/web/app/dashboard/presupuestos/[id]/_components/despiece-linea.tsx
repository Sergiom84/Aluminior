import { despieceDeCargos, FUNCION_CARGO, type ResultadoCerramientoV1 } from '@aluminior/core/estructuras'
import styles from '../presupuesto-movil.module.css'
import { eur } from '../../../../../lib/formato-importe.ts'

export interface PiezaDetalle {
  id: string
  articuloCodigo: string
  acabadoCodigo: string | null
  origenTipo: string | null
  origenId: string | null
  origenOrdinal: number | null
  cantidad: string
  largoCorteMm: string | null
  anchoCorteMm: string | null
  funcion: string | null
  costeUnitario: string | null
  costeTotal: string | null
}

const medida = (mm: string) => Number(mm).toLocaleString('es-ES')

/**
 * Despiece guardado de una línea. Los `Cargos Adic.` son filas del despiece de su
 * elemento: enseñan su importe de venta, que ya está en el precio de la línea, y
 * no tienen coste. Las columnas `Acabado` e `Importe` salen solo cuando hay alguno.
 */
export function DespieceLinea({ despiece, resultado, porComposicion }: {
  despiece: readonly PiezaDetalle[]
  resultado: ResultadoCerramientoV1 | null
  porComposicion: boolean
}) {
  const esCargo = (pieza: PiezaDetalle) => pieza.funcion === FUNCION_CARGO
  const cargos = despiece.filter(esCargo).length
  const piezas = despiece.length - cargos
  const sinCoste = despiece.filter(p => !esCargo(p) && p.costeTotal === null).length
  const costeTotal = despiece.reduce((acc, p) => acc + (p.costeTotal ? Number(p.costeTotal) : 0), 0)
  const importes = new Map((cargos && resultado ? despieceDeCargos(resultado) : [])
    .map(c => [`${c.moduloId}|${c.pieza.ordinal}`, c.importe]))
  const columnas = ['Origen', 'Artículo', ...(cargos ? ['Acabado'] : []), 'Función', 'Cdad.', 'Corte (mm)',
    'Coste ud.', 'Coste', ...(cargos ? ['Importe'] : [])]

  return (
    <details>
      <summary className="cursor-pointer py-1 text-xs" style={{ color: 'var(--al-text-muted)' }}>
        Despiece: {piezas} piezas{cargos > 0 && ` y ${cargos} ${cargos === 1 ? 'cargo' : 'cargos'}`} · {porComposicion
          ? `coste de materiales por composición ${resultado?.costeMateriales.importe != null ? eur.format(Number(resultado.costeMateriales.importe)) : 'sin valorar'}`
          : `coste de perfiles ${eur.format(costeTotal)}`}
        {sinCoste > 0 && ` · ${sinCoste} piezas sin coste`}
      </summary>
      <div className={styles.partsScroll} tabIndex={0} aria-label="Despiece desplazable">
        <table className={`${styles.partsTable} mb-2 mt-1 text-xs`}>
          <thead><tr style={{ color: 'var(--al-text-muted)' }}>
            {columnas.map(titulo => (
              <th key={titulo} className={`px-2 py-1 font-medium ${['Origen', 'Artículo', 'Acabado'].includes(titulo) ? 'text-left' : 'text-right'}`}>{titulo}</th>
            ))}
          </tr></thead>
          <tbody>{despiece.map(pieza => {
            const cargo = esCargo(pieza)
            const importe = importes.get(`${pieza.origenId}|${pieza.origenOrdinal}`)
            return (
              <tr key={pieza.id}>
                <td className="px-2 py-0.5">{pieza.origenId ? `${pieza.origenTipo === 'UNION' ? 'Unión' : 'Módulo'} ${pieza.origenId} · ${pieza.origenOrdinal}` : '—'}</td>
                <td className="px-2 py-0.5">{pieza.articuloCodigo}</td>
                {cargos > 0 && <td className="px-2 py-0.5">{pieza.acabadoCodigo ?? '—'}</td>}
                <td className="px-2 py-0.5 text-right" style={{ color: 'var(--al-text-muted)' }}>{cargo ? 'Cargo Adic.' : pieza.funcion ?? '—'}</td>
                <td className="cifra px-2 py-0.5 text-right">{Number(pieza.cantidad)}</td>
                <td className="cifra px-2 py-0.5 text-right">
                  {pieza.largoCorteMm !== null
                    ? medida(pieza.largoCorteMm) + (pieza.anchoCorteMm !== null ? ` × ${medida(pieza.anchoCorteMm)}` : '')
                    : '—'}
                </td>
                <td className="cifra px-2 py-0.5 text-right">
                  {pieza.costeUnitario !== null ? eur.format(Number(pieza.costeUnitario)) : cargo ? '—' : (
                    <span style={{ color: 'var(--al-warn)' }}>sin coste</span>
                  )}
                </td>
                <td className="cifra px-2 py-0.5 text-right">
                  {pieza.costeTotal !== null ? eur.format(Number(pieza.costeTotal)) : '—'}
                </td>
                {cargos > 0 && <td className="cifra px-2 py-0.5 text-right">
                  {!cargo ? '' : importe != null ? eur.format(Number(importe))
                    : <span style={{ color: 'var(--al-warn)' }}>sin valorar</span>}
                </td>}
              </tr>
            )
          })}</tbody>
        </table>
      </div>
    </details>
  )
}
