'use client'

import { useCallback, useRef, useState } from 'react'
import { useEnvioFormulario } from './use-envio-formulario.ts'
import { medidasCerramiento, type ConfiguracionCerramiento } from '@aluminior/core/estructuras'
import { editarCerramiento, type EstadoEdicionCerramiento } from '../../_lib/editar-cerramiento-action.ts'
import { MAXIMO_HORAS } from '../../_lib/lineas/esquema-linea.ts'
import { DisenadorEstructura } from './disenador-estructura.tsx'
import type { CatalogoComplementosDisenador } from './disenador/complementos-elemento.tsx'
import styles from '../presupuesto-movil.module.css'
import { useSeriesValidas } from './use-series-validas.ts'
import { CampoVidrio } from './vidrios/campo-vidrio.tsx'
import { CampoPrecioColocacion } from './campo-precio-colocacion.tsx'
import { usarResultadoEdicion } from './campo-edicion.tsx'
import { frenarEnvioImplicito } from './envio-implicito.ts'
import { useAvisosCerramiento } from './use-avisos-cerramiento.tsx'
import { seriesQueNoSirven } from './disenador/pendientes-elemento.ts'
import { useRotuloSerie } from './nombres-serie.tsx'

export interface DatosEdicionCerramiento {
  configuracion: ConfiguracionCerramiento
  serieCodigo: string | null
  vidrioCodigo: string | null
  acabadoCodigo: string | null
  acabadoAccesoriosCodigo?: string | null
  varianteAcristalamiento: '1' | '2'
  referencia: string | null
  cantidad: string
  horasFabricacion: string
  horasColocacion: string
  precioHoraColocacion?: string | null
  precioUnitarioManual?: string | null
}

const entrada = 'w-full rounded-md border px-3 py-2 text-sm'
const estilo = { background: 'var(--al-surface)', borderColor: 'var(--al-border-strong)' }

export function EditarCerramiento({
  presupuestoId, lineaId, datos, series, acabados, onCancelar, catalogoUniones, cotasCatalogo, complementosCatalogo,
  precioColocacionDefecto = '30.00',
}: {
  presupuestoId: string
  lineaId: string
  datos: DatosEdicionCerramiento
  series: string[]
  acabados: { codigo: string; descripcion: string }[]
  onCancelar: () => void
  catalogoUniones?: readonly import('@aluminior/core/estructuras').UnionVisual[]
  cotasCatalogo?: import('@aluminior/core/estructuras').CotasCatalogoPorEstructura
  complementosCatalogo?: CatalogoComplementosDisenador
  precioColocacionDefecto?: string
}) {
  const { estado, enviar, enviando: guardando } = useEnvioFormulario<EstadoEdicionCerramiento>(editarCerramiento)
  const formulario = useRef<HTMLFormElement>(null)
  // Guardada sin importe: el editor sigue abierto para completar lo que falta.
  usarResultadoEdicion(estado?.ok && estado.incompleta ? null : estado, formulario, onCancelar)
  const [configuracion, setConfiguracion] = useState(datos.configuracion)
  const [serie, setSerie] = useState(datos.serieCodigo ?? '')
  const rotulo = useRotuloSerie()
  const [vidrio, setVidrio] = useState(datos.vidrioCodigo ?? '')
  const [motivo, setMotivo] = useState<string | null>(null)
  const alCambiarValidez = useCallback((_valida: boolean, porque: string | null) => setMotivo(porque), [])
  const seriesValidas = useSeriesValidas(series, configuracion.modulos.map((m) => m.estructuraCodigo), vidrio)
  const avisos = useAvisosCerramiento({ estado, formulario, motivo,
    seriesMal: seriesQueNoSirven(configuracion, serie, seriesValidas.porEstructura) })
  const general = configuracion.modulos.length > 1 ? ' general' : ''
  const medidasIniciales = medidasCerramiento(datos.configuracion)
  const [anchoMm, setAnchoMm] = useState(medidasIniciales.anchoMm)
  const [altoMm, setAltoMm] = useState(medidasIniciales.altoMm)
  const actualizarDimensiones = useCallback((ancho: number, alto: number) => {
    setAnchoMm(ancho)
    setAltoMm(alto)
  }, [])

  const errores = estado && !estado.ok ? estado.errores : {}
  const identificador = (campo: string) => `${campo}-${lineaId}`
  const campo = (nombre: string) => ({
    id: identificador(nombre), name: nombre,
    'aria-invalid': errores[nombre]?.length ? true : undefined,
    'aria-describedby': errores[nombre]?.length ? `${identificador(nombre)}-error` : undefined,
  })
  const ErrorCampo = ({ nombre }: { nombre: string }) => errores[nombre]?.length ? (
    <p id={`${identificador(nombre)}-error`} role="alert" tabIndex={-1} className="mt-1 text-xs" style={{ color: 'var(--al-error)' }}>
      {errores[nombre].join('. ')}
    </p>
  ) : null

  return (
    <form ref={formulario} onSubmit={evento => { if (avisos.revisar(evento)) void enviar(evento) }}
      onKeyDown={frenarEnvioImplicito} aria-label="Editar cerramiento" className={`${styles.editorForm} rounded-md border p-4`}
      style={{ background: 'var(--al-surface)', borderColor: 'var(--al-accent)' }}>
      <input type="hidden" name="presupuestoId" value={presupuestoId} />
      <input type="hidden" name="lineaId" value={lineaId} />
      <input type="hidden" name="tipo" value="CERRAMIENTO" />
      <input type="hidden" name="codigo" value="GRUPO" />
      <input type="hidden" name="configuracionCerramiento" value={JSON.stringify(configuracion)} />
      {avisos.dialogo}

      <DisenadorEstructura presupuestoId={presupuestoId} codigo={configuracion.modulos[0].estructuraCodigo}
        anchoMm={anchoMm} altoMm={altoMm} configuracionInicial={datos.configuracion}
        onConfiguracionChange={setConfiguracion} onDimensionesChange={actualizarDimensiones}
        onValidezChange={alCambiarValidez} series={seriesValidas.grupo}
        seriesPorEstructura={seriesValidas.porEstructura} catalogoUniones={catalogoUniones}
        cotasCatalogo={cotasCatalogo} complementosCatalogo={complementosCatalogo}
        generales={{ serieCodigo: serie || null, vidrioCodigo: vidrio || null }} acabados={acabados} />

      <div className={`${styles.fields} ${styles.filaCerramiento} mt-4`}>
        <div>
          <label htmlFor={identificador('referencia')} className="mb-1 block text-sm">Ubicación</label>
          <input {...campo('referencia')} defaultValue={datos.referencia ?? ''} className={entrada} style={estilo} />
          <ErrorCampo nombre="referencia" />
        </div>
        <div>
          <label htmlFor={identificador('serieCodigo')} className="mb-1 block text-sm">Serie{general}</label>
          <select {...campo('serieCodigo')} value={serie} onChange={e => setSerie(e.target.value)} className={entrada} style={estilo}>
            <option value="">— sin serie —</option>
            {serie && !seriesValidas.grupo.includes(serie) && (
              <option value={serie}>{rotulo(serie)} · no sirve para estos modelos</option>
            )}
            {seriesValidas.grupo.map((codigo) => <option key={codigo} value={codigo}>{rotulo(codigo)}</option>)}
          </select>
          <ErrorCampo nombre="serieCodigo" />
        </div>
        <div>
          <label htmlFor={identificador('vidrioCodigo')} className="mb-1 block text-sm">Vidrio{general}</label>
          <CampoVidrio {...campo('vidrioCodigo')} value={vidrio} onChange={setVidrio} className={entrada} style={estilo} />
          <ErrorCampo nombre="vidrioCodigo" />
        </div>
        <div>
          <label htmlFor={identificador('varianteAcristalamiento')} className="mb-1 block text-sm">Acristalamiento</label>
          <select {...campo('varianteAcristalamiento')} defaultValue={datos.varianteAcristalamiento}
            className={entrada} style={estilo}>
            <option value="2">Doble cristal</option>
            <option value="1">Cristal sencillo</option>
          </select>
        </div>
        <div>
          <label htmlFor={identificador('acabadoCodigo')} className="mb-1 block text-sm">Acabado{general}</label>
          <select {...campo('acabadoCodigo')} defaultValue={datos.acabadoCodigo ?? ''} className={entrada} style={estilo}>
            <option value="">— sin acabado —</option>
            {acabados.map((acabado) => (
              <option key={acabado.codigo} value={acabado.codigo}>
                {acabado.codigo} · {acabado.descripcion}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={identificador('acabadoAccesoriosCodigo')} className="mb-1 block text-sm">Aca. Acc.</label>
          <select {...campo('acabadoAccesoriosCodigo')} defaultValue={datos.acabadoAccesoriosCodigo ?? ''}
            className={entrada} style={estilo}>
            <option value="">Según acabado</option>
            {acabados.map((acabado) => (
              <option key={acabado.codigo} value={acabado.codigo}>
                {acabado.codigo} · {acabado.descripcion}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={identificador('precioUnitarioManual')} className="mb-1 block text-sm">PVP manual (€)</label>
          <input {...campo('precioUnitarioManual')} type="number" min={0} step="0.01" placeholder="Automático"
            defaultValue={datos.precioUnitarioManual ?? ''} className={`cifra ${entrada}`} style={estilo} />
          <ErrorCampo nombre="precioUnitarioManual" />
        </div>
        <div>
          <label htmlFor={identificador('cantidad')} className="mb-1 block text-sm">Cdad.</label>
          <input {...campo('cantidad')} type="number" min={1} step={1} defaultValue={datos.cantidad}
            className={`cifra ${entrada}`} style={estilo} />
          <ErrorCampo nombre="cantidad" />
        </div>
        {([
          ['horasFabricacion', 'Horas de fabricación', datos.horasFabricacion],
          ['horasColocacion', 'Horas de colocación', datos.horasColocacion],
        ] as const).map(([nombre, etiqueta, valor]) => (
          <div key={nombre}>
            <label htmlFor={identificador(nombre)} className="mb-1 block text-sm">{etiqueta}</label>
            <input {...campo(nombre)} type="number" min={0} max={MAXIMO_HORAS} step="0.01"
              defaultValue={valor} className={`cifra ${entrada}`} style={estilo} />
            <ErrorCampo nombre={nombre} />
          </div>
        ))}
        <CampoPrecioColocacion
          presupuestoId={presupuestoId}
          precioInicial={datos.precioHoraColocacion ?? precioColocacionDefecto}
          precioDefecto={precioColocacionDefecto}
          err={errores}
          inputId={identificador('precioHoraColocacion')}
          claseEntrada={entrada}
          estiloEntrada={estilo}
          claseEtiqueta="mb-1 block text-sm" />
      </div>


      <div className={`${styles.formActions} mt-4`}>
        <button type="button" onClick={onCancelar} disabled={guardando}
          className="rounded-md border px-4 py-2 text-sm" style={{ borderColor: 'var(--al-border-strong)' }}>
          Cancelar
        </button>
        <button type="submit" disabled={guardando}
          className="rounded-md px-4 py-2 text-sm font-medium"
          style={{ background: 'var(--al-accent)', color: 'var(--al-accent-contrast)' }}>
          {guardando ? 'Guardando…' : 'Guardar cambios'}
        </button>
      </div>
    </form>
  )
}
