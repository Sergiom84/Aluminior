'use client'

import React from 'react'
import { useEffect, useRef, useState } from 'react'
import {
  ajustarCajonesColumna, crearConfiguracionCerramiento, crearConfiguracionSinDibujo,
  eliminarElementoCerramiento, esConfiguracionCerramiento, insertarModuloEnAnclaje,
  cargosDelConjunto, medidasCerramiento, moduloDesdePlantilla, plantillaDiseno, PLANTILLAS_DISENO,
  sincronizarLongitudesUniones, unionConfigurada, UNIONES_VISUALES,
  anclajeInferior, anclajeLateral, medidasPrimeraVentana, primerHueco, type AnclajeLibre, type ConfiguracionCerramiento,
  type EstructuraSinDibujo, type PlantillaDiseno,
} from '@aluminior/core/estructuras'
import { LienzoCerramiento, type ParteSeleccionada } from './lienzo-cerramiento.tsx'
import { useBorradoresCerramiento } from './use-borradores-cerramiento.ts'
import { ListaElementos, type Entrada } from './disenador/lista-elementos.tsx'
import { BarraDisenador, type VistaDisenador } from './disenador/barra-disenador.tsx'
import { PanelInferior, type CatalogosDisenador } from './disenador/panel-inferior.tsx'
import { siguienteUnionId } from './disenador/opciones-cerramiento.tsx'
import { useInsercionVentanas } from './disenador/use-insercion-ventanas.ts'
import { LienzoVacio, LienzoConExtremos } from './disenador/lienzo-insercion.tsx'
import { useMoverElemento } from './disenador/use-mover-elemento.ts'
import { useHistorialCerramiento } from './disenador/use-historial-cerramiento.ts'
import { accionDeTeclado } from './disenador/historial.ts'
import { SelectorVentana, PreguntaMedidas, OpcionesMedidas } from './disenador/dialogos-insercion.tsx'
import { configuracionTrasAceptarDiseno } from './disenador/diseno-propio/aplicar-diseno.ts'
import { DialogoDisenoPropio } from './disenador/diseno-propio/dialogo-diseno-propio.tsx'
import { useEliminarElemento } from './disenador/use-eliminar-elemento.tsx'
import { motivoSinGuardar } from './disenador/pendientes-elemento.ts'
import { AvisoCentral } from './aviso-central.tsx'
import styles from '../presupuesto-movil.module.css'

function seleccionModulo(configuracion: ConfiguracionCerramiento, id: string): ParteSeleccionada {
  const modulo = configuracion.modulos.find((actual) => actual.id === id)!
  const plantilla = plantillaDiseno(modulo.estructuraCodigo) ?? PLANTILLAS_DISENO[0]
  return { moduloId: id, elemento: primerHueco(plantilla.composicion).id, parte: 'vidrio' }
}

/**
 * Configurador de cerramientos con la disposición de Productor: lienzo, lista
 * de elementos y uniones, y barra inferior que alterna catálogo, propiedades,
 * uniones y opciones de herraje y acristalamiento.
 */
export function DisenadorEstructura({
  presupuestoId = '', codigo, anchoMm, altoMm, configuracionInicial, vacio = false, series = [], seriesPorEstructura, panelMosquiteras,
  catalogoUniones = UNIONES_VISUALES, cotasCatalogo = {}, complementosCatalogo, opcionesCatalogo, onElementoOpcionesChange,
  generales = { serieCodigo: null, vidrioCodigo: null }, acabados = [], onConfiguracionChange,
  onDimensionesChange, onValidezChange,
}: Partial<CatalogosDisenador> & {
  /** Da la tarifa con la que se consultan los cargos adicionales. */
  presupuestoId?: string
  codigo: string
  anchoMm: number
  altoMm: number
  configuracionInicial?: ConfiguracionCerramiento
  vacio?: boolean
  onConfiguracionChange: (configuracion: ConfiguracionCerramiento) => void
  onDimensionesChange: (anchoMm: number, altoMm: number) => void
  /** `motivo` explica por qué no se puede guardar todavía. */
  onValidezChange?: (valida: boolean, motivo: string | null) => void
  onElementoOpcionesChange?: (elemento: { serie: string; estructura: string } | null) => void
}) {
  const historial = useHistorialCerramiento(() => {
    if (configuracionInicial) return configuracionInicial
    if (vacio) return null
    const base = crearConfiguracionCerramiento(plantillaDiseno(codigo) ?? PLANTILLAS_DISENO[0])
    return { ...base, modulos: [{ ...base.modulos[0], anchoMm, altoMm }] }
  }, (siguiente) => {
    // Tras deshacer o rehacer, la selección vuelve al primero si su elemento ya no existe.
    setAviso(null)
    const existe = siguiente && seleccion && [...siguiente.modulos, ...siguiente.uniones]
      .some((p) => p.id === (seleccion.parte === 'union' ? seleccion.elemento : seleccion.moduloId))
    if (!siguiente) { setSeleccion(null); setVista('catalogo') } else if (!existe) setSeleccion(seleccionModulo(siguiente, siguiente.modulos[0].id))
  })
  const configuracion = historial.configuracion
  // Colocar, quitar o mover piezas cambia la columna que cubre cada persiana y lo que mide cada unión.
  const setConfiguracion = (siguiente: ConfiguracionCerramiento) =>
    historial.registrar(sincronizarLongitudesUniones(configuracion, ajustarCajonesColumna(configuracion, siguiente)))
  const region = useRef<HTMLElement>(null)
  const enfocar = useRef<string | null>(null)
  useEffect(() => {
    if (!enfocar.current) return
    region.current?.querySelector<SVGElement>(`[data-modulo-id="${enfocar.current}"]`)?.focus()
    enfocar.current = null
  }, [configuracion])
  const edicion = useBorradoresCerramiento(configuracion, historial.registrar, catalogoUniones)
  const [seleccion, setSeleccion] = useState<ParteSeleccionada | null>(() =>
    configuracion ? seleccionModulo(configuracion, configuracion.modulos[0].id) : null)
  const [vista, setVista] = useState<VistaDisenador>(configuracion ? 'propiedades' : 'catalogo')
  const [preparada, setPreparada] = useState<PlantillaDiseno | null>(null)
  const [arrastrada, setArrastrada] = useState<PlantillaDiseno | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const [editandoDisenoId, setEditandoDisenoId] = useState<string | null>(null)
  const insertando = arrastrada ?? preparada
  const historialLibre = !edicion.pendientes && !insertando

  const motivo = motivoSinGuardar(configuracion, edicion.borradores, catalogoUniones)
  useEffect(() => { onValidezChange?.(motivo === null, motivo) }, [motivo, onValidezChange])
  useEffect(() => {
    if (!configuracion) return
    const medidas = medidasCerramiento(configuracion)
    onConfiguracionChange(configuracion)
    onDimensionesChange(medidas.anchoMm, medidas.altoMm)
  }, [configuracion, onConfiguracionChange, onDimensionesChange])

  const terminarInsercion = () => { setPreparada(null); setArrastrada(null) }
  const colocar = (plantilla: PlantillaDiseno, anclaje: AnclajeLibre | null, copiar = false) => {
    if (edicion.pendientes) return
    if (configuracion && !anclaje) return
    const referencia = copiar ? medidasPrimeraVentana(configuracion) : null
    const nuevo = { ...moduloDesdePlantilla(plantilla), ...referencia }
    const siguiente = !configuracion
      ? crearConfiguracionCerramiento(plantilla)
      : insertarModuloEnAnclaje(configuracion, nuevo, anclaje!)
    if (configuracion && siguiente === configuracion) {
      setAviso(`${plantilla.codigo} no cabe en esa posición sin solapar otro elemento.`)
      return
    }
    setAviso(null)
    enfocar.current = siguiente.modulos.at(-1)!.id
    setConfiguracion(siguiente)
    // Elemento añadido a un cerramiento existente: ancho y alto llegan vacíos para teclearlos sin borrar.
    if (configuracion && !copiar) edicion.editarModulo(siguiente.modulos.at(-1)!.id, { anchoMm: NaN, altoMm: NaN })
    setVista('propiedades')
    setSeleccion(seleccionModulo(siguiente, siguiente.modulos.at(-1)!.id))
    terminarInsercion()
  }
  const insercion = useInsercionVentanas(configuracion, colocar)
  const mover = useMoverElemento({ configuracion, bloqueado: edicion.pendientes, onAviso: setAviso,
    onMovido: (siguiente, id) => {
      enfocar.current = id
      setConfiguracion(siguiente)
      setSeleccion(seleccionModulo(siguiente, id))
    } })
  /** Lienzo vacío: primer elemento; si no, en el anclaje dado, avisando si no hay sitio. */
  const colocarEn = (plantilla: PlantillaDiseno, anclaje: AnclajeLibre | null, donde: string) => {
    if (configuracion && !anclaje) {
      setAviso(`${plantilla.codigo} no cabe ${donde} sin solapar otro elemento.`)
      return
    }
    if (!edicion.pendientes) insercion.solicitar(plantilla, anclaje)
  }
  const colocarLateral = (plantilla: PlantillaDiseno) =>
    colocarEn(plantilla, configuracion ? anclajeLateral(configuracion) : null, 'a la derecha')
  const colocarSinDibujo = (estructura: EstructuraSinDibujo, anclaje: AnclajeLibre | null = configuracion ? anclajeLateral(configuracion) : null) => {
    if (edicion.pendientes) return
    if (configuracion && !anclaje) {
      setAviso(`${estructura.codigo} no cabe a la derecha sin solapar otro elemento.`)
      return
    }
    const siguiente = !configuracion
      ? crearConfiguracionSinDibujo(estructura)
      : insertarModuloEnAnclaje(configuracion, {
        estructuraCodigo: estructura.codigo, anchoMm: estructura.anchoMm, altoMm: estructura.altoMm, sinDibujo: true,
      }, anclaje!)
    if (configuracion && siguiente === configuracion) {
      setAviso(`${estructura.codigo} no cabe en esa posición sin solapar otro elemento.`)
      return
    }
    if (!esConfiguracionCerramiento(siguiente, catalogoUniones)) {
      setAviso(`No se puede colocar ${estructura.codigo}.`)
      return
    }
    setAviso(null)
    enfocar.current = siguiente.modulos.at(-1)!.id
    setConfiguracion(siguiente)
    setVista('propiedades')
    setSeleccion(seleccionModulo(siguiente, siguiente.modulos.at(-1)!.id))
    terminarInsercion()
  }

  // Con `Cargos Adic.` a la vista, tocar otro elemento enseña los suyos; una unión no los tiene.
  const seleccionar = (parte: ParteSeleccionada) => {
    setSeleccion(parte)
    setVista(vista === 'cargos' && parte.parte !== 'union' ? 'cargos' : 'propiedades')
  }
  const seleccionarEntrada = (entrada: Entrada) => seleccionar(entrada.tipo === 'modulo'
    ? seleccionModulo(configuracion!, entrada.id)
    : { moduloId: entrada.id, elemento: entrada.id, parte: 'union' })
  const seleccionarSiguienteUnion = () => {
    const id = configuracion ? siguienteUnionId(configuracion, seleccion?.parte === 'union' ? seleccion.elemento : null) : null
    if (id) seleccionar({ moduloId: id, elemento: id, parte: 'union' })
  }

  const modulo = configuracion && seleccion?.parte !== 'union'
    ? configuracion.modulos.find((actual) => actual.id === seleccion?.moduloId) ?? null : null
  const union = configuracion && seleccion?.parte === 'union'
    ? configuracion.uniones.find((actual) => actual.id === seleccion.elemento) ?? null : null
  const moduloOpciones = modulo ?? configuracion?.modulos[0] ?? null
  const serieOpciones = moduloOpciones?.materiales?.serieCodigo ?? generales.serieCodigo ?? ''
  const estructuraOpciones = moduloOpciones?.estructuraCodigo ?? ''
  useEffect(() => {
    onElementoOpcionesChange?.(moduloOpciones ? { serie: serieOpciones, estructura: estructuraOpciones } : null)
  }, [moduloOpciones, serieOpciones, estructuraOpciones, onElementoOpcionesChange])
  const medidas = configuracion ? medidasCerramiento(configuracion) : { anchoMm: 0, altoMm: 0 }
  const inferior = configuracion ? anclajeInferior(configuracion, modulo?.id ?? null) : null

  const eliminar = (id: string) => {
    if (!configuracion) return
    const siguiente = eliminarElementoCerramiento(configuracion, id)
    if (!siguiente) {
      setAviso('No se puede eliminar: los demás elementos se solaparían. Mueve antes alguno.')
      return
    }
    setAviso(null)
    const quedan = new Set([...siguiente.modulos, ...siguiente.uniones].map((actual) => actual.id))
    configuracion.modulos.filter((m) => !quedan.has(m.id)).forEach((m) => edicion.descartar('modulos', m.id))
    configuracion.uniones.filter((u) => !quedan.has(u.id)).forEach((u) => edicion.descartar('uniones', u.id))
    setConfiguracion(siguiente)
    setSeleccion(seleccionModulo(siguiente, siguiente.modulos[0].id))
  }
  const eliminacion = useEliminarElemento({ configuracion, modulo, onQuitar: edicion.quitarComplemento, onEliminar: eliminar })
  const textoAviso = edicion.error ?? aviso

  return (
    <section ref={region} className={`${styles.designer} al-designer`} aria-label="Diseñador de cerramientos"
      onKeyDown={(evento) => {
        const accion = accionDeTeclado(evento)
        if (accion && historialLibre && !mover.moviendo) {
          evento.preventDefault()
          historial[accion]()
          return
        }
        if (evento.key !== 'Escape') return
        if (mover.moviendo) mover.cancelar()
        else if (insertando) terminarInsercion()
      }}>
      <BarraDisenador elementos={configuracion?.modulos.length ?? 0} vista={vista}
        hayTapajuntas={Boolean(complementosCatalogo?.tapajuntas.length || configuracion?.tapajuntas)}
        onVista={(siguiente) => {
          if ((siguiente === 'propiedades' || siguiente === 'cargos') && seleccion?.parte === 'union' && configuracion) {
            setSeleccion(seleccionModulo(configuracion, configuracion.modulos[0].id))
          }
          setVista(siguiente)
        }}
        cargos={configuracion ? cargosDelConjunto(configuracion).length : 0}
        uniones={configuracion?.uniones.length ?? 0}
        unionesSinConfigurar={configuracion?.uniones.filter((u) => !unionConfigurada(u)).length ?? 0}
        unionActiva={seleccion?.parte === 'union'}
        onUniones={configuracion && configuracion.uniones.length > 0 ? seleccionarSiguienteUnion : null}
        medidas={medidas} preparada={preparada} onMedidas={insercion.abrirOpciones}
        onColocarDerecha={configuracion && preparada && !edicion.pendientes
          ? () => colocarLateral(preparada) : null}
        onColocarDebajo={configuracion && preparada && !edicion.pendientes
          ? () => colocarEn(preparada, inferior, 'debajo') : null}
        onDeshacer={historial.puedeDeshacer && historialLibre && !mover.moviendo ? historial.deshacer : null}
        onRehacer={historial.puedeRehacer && historialLibre && !mover.moviendo ? historial.rehacer : null} />

      <div className="al-designer-canvas" data-testid="designer-canvas" data-insertando={Boolean(insertando) || undefined}>
        {configuracion
          ? <LienzoConExtremos configuracion={configuracion} inferior={inferior} bloqueado={edicion.pendientes || insercion.preferencia.guardando}
              onAbrir={insercion.abrirSelector}>
            <LienzoCerramiento configuracion={configuracion} moduloActivoId={modulo?.id ?? ''}
              seleccion={seleccion ?? { moduloId: '', elemento: '', parte: 'vidrio' }}
              onModuloActivo={() => undefined} onSeleccion={seleccionar}
              insercion={{ activa: Boolean(insertando) && !edicion.pendientes,
                onInsertar: (anclaje) => insercion.solicitar(insertando!, anclaje) }}
              movimiento={{ moduloId: mover.moviendo, anclajes: mover.anclajes, puedeMover: mover.puedeMover,
                onIniciar: mover.iniciar, onMover: mover.mover, onCancelar: mover.cancelar,
                onBloqueado: (id) => { if (mover.movible(id)) mover.avisarBloqueo() } }} />
            </LienzoConExtremos>
          : <LienzoVacio preparada={preparada} onColocar={(plantilla) => insercion.solicitar(plantilla, null)}
              onAbrir={() => insercion.abrirSelector(null)} />}
      </div>

      <aside className="al-designer-lista">
        <ListaElementos configuracion={configuracion} catalogoUniones={catalogoUniones}
          seleccionadoId={seleccion?.parte === 'union' ? seleccion.elemento : modulo?.id ?? null}
          onSeleccionar={seleccionarEntrada} />
      </aside>

      <PanelInferior presupuestoId={presupuestoId} motivo={edicion.pendientes ? motivo : null} configuracion={configuracion}
        vista={vista} modulo={modulo} union={union} edicion={edicion} historial={historial} mover={mover}
        catalogos={{ series, seriesPorEstructura, panelMosquiteras, catalogoUniones, cotasCatalogo, complementosCatalogo,
          opcionesCatalogo, generales, acabados }}
        opciones={moduloOpciones && { serie: serieOpciones, estructura: estructuraOpciones }}
        preparada={preparada} onPreparar={setPreparada} onArrastre={setArrastrada}
        onColocar={colocarLateral} onColocarSinDibujo={colocarSinDibujo} onConfiguracion={setConfiguracion}
        onLimpiarAviso={() => setAviso(null)} onEliminar={eliminacion.abrir} onDisenoPropio={setEditandoDisenoId}
        onSiguienteUnion={seleccionarSiguienteUnion} />
      {eliminacion.dialogo}
      {textoAviso && <AvisoCentral titulo="Revisa el cerramiento" mensajes={[textoAviso]}
        onCerrar={() => { setAviso(null); edicion.limpiarError() }} />}
      {insercion.selector && <SelectorVentana onCerrar={insercion.cerrarSelector}
        onElegir={plantilla => insercion.solicitar(plantilla, insercion.selector!.destino)}
        onElegirSinDibujo={estructura => colocarSinDibujo(estructura, insercion.selector!.destino)} />}
      {insercion.pregunta && insercion.medidas && <PreguntaMedidas {...insercion.medidas}
        onCerrar={insercion.cerrarPregunta} onElegir={insercion.responder}
        guardando={insercion.preferencia.guardando} error={insercion.preferencia.error} />}
      {insercion.opciones && <OpcionesMedidas preferencia={insercion.preferencia.preferencia}
        onCerrar={insercion.cerrarOpciones} guardando={insercion.preferencia.guardando}
        error={insercion.preferencia.error} onElegir={async opcion => {
          if (await insercion.preferencia.cambiar(opcion)) insercion.cerrarOpciones()
        }} />}
      {configuracion && editandoDisenoId && (() => {
        const moduloDiseno = configuracion.modulos.find(m => m.id === editandoDisenoId)
        if (!moduloDiseno) return null
        return (
          <DialogoDisenoPropio
            modulo={moduloDiseno}
            vidrioGeneral={generales.vidrioCodigo}
            onCerrar={() => setEditandoDisenoId(null)}
            onAceptar={diseno => {
              const siguiente = configuracionTrasAceptarDiseno(configuracion, moduloDiseno.id, diseno, catalogoUniones)
              if (!siguiente) return false
              setConfiguracion(siguiente)
              setEditandoDisenoId(null)
              return true
            }}
            onRestablecer={() => {
              const siguiente = configuracionTrasAceptarDiseno(configuracion, moduloDiseno.id, null, catalogoUniones)
              if (!siguiente) return false
              setConfiguracion(siguiente)
              setEditandoDisenoId(null)
              return true
            }} />
        )
      })()}
    </section>
  )
}
