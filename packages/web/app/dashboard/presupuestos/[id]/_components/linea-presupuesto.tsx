'use client'

import type { ResultadoCerramientoV1 } from '@aluminior/core/estructuras'
import { useCallback, useRef } from 'react'
import { avisosLegibles } from './avisos-legibles.ts'
import { useEdicionLineaActiva } from './edicion-linea-activa.tsx'
import { EditarArticulo } from './editar-articulo'
import type { CargoPantalla } from './cargos-adicionales/filas-cargos.ts'
import { ELEMENTOS_SUELTOS_CON_CARGO } from '../../_lib/articulos/elemento-suelto'
import { BotonBorrarLinea } from './boton-borrar-linea.tsx'
import { MiniaturaCerramiento } from './miniatura-cerramiento.tsx'
import { EditarCerramiento, type DatosEdicionCerramiento } from './editar-cerramiento.tsx'
import styles from '../presupuesto-movil.module.css'
import { DespieceLinea, type PiezaDetalle } from './despiece-linea.tsx'
import { eur } from '../../../../../lib/formato-importe.ts'

export interface LineaDetalle {
  id: string
  orden: number
  tipo: string
  articuloCodigo: string | null
  acabadoArticuloCodigo: string | null
  descripcion: string
  referencia: string | null
  anchoMm: number | null
  altoMm: number | null
  cantidad: string
  precioUnitario: string | null
  descuento: string | null
  total: string | null
  valoracionCompleta: boolean
  avisoValoracion: string | null
  pvpManual?: boolean
}

export function LineaPresupuesto({
  linea: l, presupuestoId, despiece, edicion, series, acabados, resultado, manoObra, editable, catalogoUniones,
  cotasCatalogo, complementosCatalogo, precioColocacionDefecto = '30.00', cargos = [],
}: {
  cargos?: CargoPantalla[]
  editable: boolean
  linea: LineaDetalle
  resultado: ResultadoCerramientoV1 | null
  manoObra: { id: string; concepto: string; horas: string | null; importe: string | null }[]
  presupuestoId: string
  despiece: PiezaDetalle[]
  edicion: DatosEdicionCerramiento | null
  series: string[]
  acabados: { codigo: string; descripcion: string }[]
  catalogoUniones?: readonly import('@aluminior/core/estructuras').UnionVisual[]
  cotasCatalogo?: import('@aluminior/core/estructuras').CotasCatalogoPorEstructura
  complementosCatalogo?: import('./disenador/complementos-elemento.tsx').CatalogoComplementosDisenador
  precioColocacionDefecto?: string
}) {
  const edicionActiva = useEdicionLineaActiva()
  const editando = edicionActiva.activa === l.id
  const otraEnEdicion = edicionActiva.activa !== null && !editando
  const botonEditar = useRef<HTMLButtonElement>(null)
  const { cerrar } = edicionActiva
  const cerrarEditor = useCallback(() => { cerrar(); requestAnimationFrame(() => botonEditar.current?.focus()) }, [cerrar])
  const esArticuloEditable = editable && l.tipo === 'ARTICULO'
  const esCerramientoEditable = editable && Boolean(edicion)
  const articulo = l.tipo === 'ARTICULO'
    ? (l.articuloCodigo ?? '—')
    : l.tipo === 'CERRAMIENTO'
      ? (edicion && edicion.configuracion.modulos.length === 1
        ? edicion.configuracion.modulos[0].estructuraCodigo
        : 'GRUPO')
      : (l.articuloCodigo ?? '—')
  const avisos = avisosLegibles(l.avisoValoracion, edicion?.configuracion)
  const acabado = l.tipo === 'ARTICULO'
    ? (l.acabadoArticuloCodigo ?? '—')
    : (edicion?.acabadoCodigo ?? '—')

  return (
    <>
      <tr className="border-b" style={{ borderColor: 'var(--al-border)' }}>
        <td className="px-3 py-2 font-mono text-[11px]">{articulo}
          {(esCerramientoEditable || esArticuloEditable) && (
            <button ref={botonEditar} type="button" disabled={otraEnEdicion}
              onClick={() => editando ? cerrarEditor() : edicionActiva.abrir(l.id)}
              className="al-command al-linea-editar" aria-expanded={editando}>
              {editando ? 'Cerrar edición' : 'Editar'}
            </button>
          )}
        </td>
        <td className="px-3 py-2" style={{ whiteSpace: 'pre-line', overflowWrap: 'break-word', minWidth: '22rem' }}>
          {l.descripcion}
          {avisos.map(aviso => (
            <div key={aviso} className="mt-0.5 text-xs" style={{ color: 'var(--al-warn)' }}>{aviso}</div>
          ))}
        </td>
        <td className="px-3 py-2" style={{ color: 'var(--al-text-muted)' }}>{l.referencia ?? '—'}</td>
        <td className="px-3 py-2 font-mono text-[11px]">{acabado}</td>
        <td className="cifra px-3 py-2">{Number(l.cantidad)}</td>
        <td className="cifra px-3 py-2">{l.anchoMm ?? '—'}</td>
        <td className="cifra px-3 py-2">{l.altoMm ?? '—'}</td>
        <td className="cifra px-3 py-2">
          {!l.valoracionCompleta ? (
            <span className="text-xs" style={{ color: 'var(--al-warn)' }}
              title={avisos.join('\n') || 'La línea tiene partes pendientes de valorar.'}>sin valorar</span>
          ) : (
            <>
              {eur.format(Number(l.precioUnitario))}
              {l.pvpManual && <div className="text-[10px]" style={{ color: 'var(--al-text-muted)' }}>PVP manual</div>}
              {l.avisoValoracion && <div className="text-[10px] uppercase" style={{ color: 'var(--al-warn)' }}>con avisos</div>}
            </>
          )}
        </td>
        <td className="cifra px-3 py-2">{Number(l.descuento ?? 0)}</td>
        <td className="cifra px-3 py-2 font-medium">
          {!l.valoracionCompleta || l.total === null ? '—' : eur.format(Number(l.total))}
          {manoObra.map(f => <div key={f.id} className="mt-1 text-xs font-normal" style={{ color: 'var(--al-text-muted)' }}>
            {f.concepto === 'COLOCACION' ? 'Colocación' : 'Fabricación'} {f.horas === null ? '—' : Number(f.horas)} h / ud.: {f.importe === null ? 'sin valorar' : eur.format(Number(f.importe))}
          </div>)}
        </td>
        <td className="px-2 py-1">
          {edicion && (
            <div className="al-line-thumb">
              <MiniaturaCerramiento configuracion={edicion.configuracion} />
            </div>
          )}
        </td>
        <td className="px-3 py-2 text-right">
          {editable && <BotonBorrarLinea lineaId={l.id} presupuestoId={presupuestoId} />}
        </td>
      </tr>
      {editando && esCerramientoEditable && edicion && (
        <tr className="border-b" style={{ borderColor: 'var(--al-border)' }}>
          <td colSpan={12} className={`${styles.editorCell} p-3`}>
            <EditarCerramiento presupuestoId={presupuestoId} lineaId={l.id} datos={edicion}
              series={series} acabados={acabados} onCancelar={cerrarEditor} catalogoUniones={catalogoUniones}
              cotasCatalogo={cotasCatalogo} complementosCatalogo={complementosCatalogo}
              precioColocacionDefecto={precioColocacionDefecto} />
          </td>
        </tr>
      )}
      {editando && esArticuloEditable && <tr><td colSpan={12} className={`${styles.editorCell} p-3`}>
        <EditarArticulo presupuestoId={presupuestoId} lineaId={l.id} cantidad={l.cantidad}
          referencia={l.referencia} onCancelar={cerrarEditor}
          cargos={l.articuloCodigo && ELEMENTOS_SUELTOS_CON_CARGO.includes(l.articuloCodigo) && !l.pvpManual ? { iniciales: cargos, acabados, precioGuardado: l.precioUnitario,
            elemento: { codigo: l.articuloCodigo, acabadoCodigo: l.acabadoArticuloCodigo, anchoMm: l.anchoMm, altoMm: l.altoMm } } : undefined}
          pendientePrecio={!l.valoracionCompleta && l.precioUnitario === null && l.total === null}
          revalorable={!l.valoracionCompleta && l.precioUnitario === null && l.total === null && l.articuloCodigo !== null} />
      </td></tr>}
      {despiece.length > 0 && (
        <tr className="border-b" style={{ borderColor: 'var(--al-border)' }}>
          <td colSpan={12} className="px-3 py-1" style={{ background: 'var(--al-surface-muted)' }}>
            <DespieceLinea despiece={despiece} resultado={resultado} porComposicion={l.tipo === 'CERRAMIENTO'} />
          </td>
        </tr>
      )}
    </>
  )
}
