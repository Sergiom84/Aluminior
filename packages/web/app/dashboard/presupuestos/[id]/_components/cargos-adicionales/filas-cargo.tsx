import { eur } from '../../../../../../lib/formato-importe.ts'
import type { FichaCargo } from '../../../_lib/consultar-cargo-action.ts'
import { calcularFila, type CargoPantalla, type FilaCargos } from './filas-cargos.ts'
import estilos from './cargos.module.css'

const UNIDAD: Record<string, string> = { ML: 'm', M2: 'm²', UD: 'ud' }
export const importe = (valor: string | null) => valor === null ? 'sin valorar' : eur.format(Number(valor))

/** La fila con la ficha y el precio de tarifa leídos. Con `Respetar PVP` el precio tecleado no se toca. */
export const conFicha = <T extends CargoPantalla>(fila: T, ficha: Extract<FichaCargo, { ok: true }>): T => ({
  ...fila, descripcion: ficha.descripcion, tipoMetraje: ficha.tipoMetraje, regla: ficha.regla,
  precio: fila.respetarPrecio ? fila.precio : ficha.precio === null ? '' : String(Number(ficha.precio)) })

/** Tabla de `Cargos Adic.`, común a los artículos sueltos y a los elementos de un cerramiento. No guarda estado. */
export function FilasCargo({ filas, acabados, onCambiar, onConsultar, onQuitar }: {
  filas: readonly FilaCargos[]
  acabados: readonly { codigo: string; descripcion: string }[]
  onCambiar: (clave: number, cambio: Partial<CargoPantalla>) => void
  onConsultar: (fila: FilaCargos) => void
  onQuitar: (clave: number) => void
}) {
  if (!filas.length) return null
  return <div className={estilos.marco} tabIndex={0} role="group" aria-label="Cargos adicionales, tabla desplazable">
    <table className={estilos.tabla}>
      <thead><tr>
        {['Artículo', 'Acabado', 'Cdad.', 'Ancho (mm)', 'Alto (mm)', 'Metraje', 'Precio', 'Respetar PVP', 'Total', ''].map((t, i) =>
          <th key={t} scope="col" className={i > 1 ? estilos.num : undefined}>{t}</th>)}
      </tr></thead>
      <tbody>{filas.map((f, indice) => {
        const calculo = calcularFila(f)
        const nombre = (campo: string) => `${campo}, cargo ${indice + 1}`
        const cifra = (campo: 'cantidad' | 'anchoMm' | 'largoMm', etiqueta: string) => <td>
          <input type="number" min={0} step="0.01" className="cifra" aria-label={nombre(etiqueta)} value={f[campo]}
            onChange={e => onCambiar(f.clave, { [campo]: e.target.value })} /></td>
        return <tr key={f.clave}>
          <td className={estilos.articulo}>
            <input data-cargo={f.clave} aria-label={nombre('Artículo')} value={f.articuloCodigo} maxLength={40}
              aria-invalid={f.aviso ? true : undefined} autoComplete="off" spellCheck={false}
              onChange={e => onCambiar(f.clave, { articuloCodigo: e.target.value.toUpperCase(), tipoMetraje: '', descripcion: '' })}
              onBlur={() => { if (!f.tipoMetraje) onConsultar(f) }}
              onKeyDown={e => { if (e.key === 'Enter' && !f.tipoMetraje) onConsultar(f) }} />
            {f.descripcion && <span className={estilos.detalle}>{f.descripcion}</span>}
            {f.aviso && <span role="alert" className={estilos.aviso}>{f.aviso}</span>}
          </td>
          <td><select aria-label={nombre('Acabado')} value={f.acabadoCodigo} onChange={e => {
            onCambiar(f.clave, { acabadoCodigo: e.target.value })
            onConsultar({ ...f, acabadoCodigo: e.target.value })
          }}>
            <option value="">Genérico</option>
            {acabados.map(a => <option key={a.codigo} value={a.codigo}>{a.codigo} · {a.descripcion}</option>)}
          </select></td>
          {cifra('cantidad', 'Cdad.')}{cifra('anchoMm', 'Ancho (mm)')}{cifra('largoMm', 'Alto (mm)')}
          <td className={`cifra ${estilos.num}`}>{calculo.metraje === null ? '—'
            : `${Number(calculo.metraje).toLocaleString('es-ES', { minimumFractionDigits: 3 })} ${UNIDAD[f.tipoMetraje] ?? ''}`}</td>
          <td><input type="number" min={0} step="0.0001" className="cifra" aria-label={nombre('Precio')} value={f.precio}
            onChange={e => onCambiar(f.clave, { precio: e.target.value, respetarPrecio: e.target.value !== '' })} /></td>
          <td className={estilos.num}><input type="checkbox" aria-label={nombre('Respetar PVP')} checked={f.respetarPrecio}
            onChange={e => {
              onCambiar(f.clave, { respetarPrecio: e.target.checked })
              if (!e.target.checked) onConsultar({ ...f, respetarPrecio: false })
            }} /></td>
          <td className={`cifra ${estilos.num}`}>{f.tipoMetraje ? importe(calculo.total) : '—'}</td>
          <td><button type="button" className="al-command" aria-label={`Quitar cargo ${indice + 1}`}
            onClick={() => onQuitar(f.clave)}>Quitar</button></td>
        </tr>
      })}</tbody>
    </table>
  </div>
}
