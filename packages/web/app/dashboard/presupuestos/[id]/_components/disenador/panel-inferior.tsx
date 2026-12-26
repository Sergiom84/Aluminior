'use client'

import React from 'react'
import {
  admiteTipoUnion, altoColumnaCompactoMm, cambiarEstructuraModuloCerramiento, cambiarInvisibleModulo, esModuloInvisible,
  posicionesCerramiento, seriesContiguasUnion, tieneTuboLateral,
  type ConfiguracionCerramiento, type CotasCatalogoPorEstructura, type EstructuraSinDibujo, type MaterialesGenerales,
  type ModuloCerramiento, type PlantillaDiseno, type UnionCerramiento, type UnionVisual,
} from '@aluminior/core/estructuras'
import { EditorUnion } from '../editor-union.tsx'
import type { useBorradoresCerramiento } from '../use-borradores-cerramiento.ts'
import type { AcabadoCatalogo } from './acabados-elemento.tsx'
import type { VistaDisenador } from './barra-disenador.tsx'
import { CatalogoInferior } from './catalogo-inferior.tsx'
import type { CatalogoComplementosDisenador } from './complementos-elemento.tsx'
import { entradasCerramiento } from './lista-elementos.tsx'
import { OpcionesCerramiento, type PropsOpcionesCerramiento } from './opciones-cerramiento.tsx'
import { PanelCargos } from './panel-cargos.tsx'
import { PanelElemento } from './panel-elemento.tsx'
import { PanelTapajuntas } from './panel-tapajuntas.tsx'
import type { useHistorialCerramiento } from './use-historial-cerramiento.ts'
import type { useMoverElemento } from './use-mover-elemento.ts'

/** Lo que el diseñador recibe del catálogo y de los datos generales de la línea. */
export interface CatalogosDisenador {
  series: readonly string[]
  /** Series que sirven a cada estructura; el elemento ofrece las de la suya. */
  seriesPorEstructura: Readonly<Record<string, readonly string[]>> | undefined
  /** Panel de la familia Mosquiteras del catálogo, solo al dar de alta una línea. */
  panelMosquiteras: React.ReactNode
  catalogoUniones: readonly UnionVisual[]
  cotasCatalogo: CotasCatalogoPorEstructura
  complementosCatalogo: CatalogoComplementosDisenador | undefined
  opcionesCatalogo: PropsOpcionesCerramiento | undefined
  /** Materiales generales de la línea, para mostrar lo que heredan los elementos. */
  generales: MaterialesGenerales
  /** Acabados del catálogo para el acabado propio de módulos y uniones. */
  acabados: readonly AcabadoCatalogo[]
}

/** Barra inferior del diseñador: aviso de lo pendiente y el panel de la vista elegida. No guarda estado. */
export function PanelInferior({
  presupuestoId, motivo, configuracion, vista, modulo, union, edicion, historial, mover, catalogos, opciones, preparada,
  onPreparar, onArrastre, onColocar, onColocarSinDibujo, onConfiguracion, onLimpiarAviso, onEliminar, onDisenoPropio, onSiguienteUnion,
}: {
  presupuestoId: string
  /** Qué elemento tiene cambios sin actualizar y qué le falta; null si no hay ninguno. */
  motivo: string | null
  configuracion: ConfiguracionCerramiento | null
  vista: VistaDisenador
  modulo: ModuloCerramiento | null
  union: UnionCerramiento | null
  edicion: ReturnType<typeof useBorradoresCerramiento>
  historial: Pick<ReturnType<typeof useHistorialCerramiento>, 'editar' | 'completar'>
  mover: Pick<ReturnType<typeof useMoverElemento>, 'moviendo' | 'movible' | 'iniciar' | 'cancelar'>
  catalogos: CatalogosDisenador
  /** Serie y estructura con las que se consultan herraje y acristalamiento. */
  opciones: { serie: string; estructura: string } | null
  preparada: PlantillaDiseno | null
  onPreparar: (plantilla: PlantillaDiseno | null) => void
  onArrastre: (plantilla: PlantillaDiseno | null) => void
  onColocar: (plantilla: PlantillaDiseno) => void
  onColocarSinDibujo: (estructura: EstructuraSinDibujo) => void
  onConfiguracion: (siguiente: ConfiguracionCerramiento) => void
  onLimpiarAviso: () => void
  onEliminar: () => void
  onDisenoPropio: (id: string) => void
  onSiguienteUnion: () => void
}) {
  const { series, seriesPorEstructura, catalogoUniones, complementosCatalogo, generales, acabados } = catalogos
  const indiceDe = (id: string) => entradasCerramiento(configuracion!).find((e) => e.id === id)!.indice
  return (
    <div className="al-designer-inferior">
      {motivo && <p role="status">{motivo}</p>}
      {vista === 'catalogo' || !configuracion
        ? <CatalogoInferior preparada={preparada} onPreparar={onPreparar} onArrastre={onArrastre}
            onColocar={onColocar} onColocarSinDibujo={onColocarSinDibujo} panelMosquiteras={catalogos.panelMosquiteras} />
        : vista === 'propiedades' && (modulo
          ? <PanelElemento modulo={modulo} borrador={edicion.borradores.modulos[modulo.id] ?? {}}
              cotasCatalogo={catalogos.cotasCatalogo[modulo.estructuraCodigo] ?? []}
              complementosCatalogo={complementosCatalogo} altoColumnaMm={altoColumnaCompactoMm(configuracion, modulo.id)}
              tuboLateral={tieneTuboLateral(configuracion, modulo.id)}
              generales={generales} series={seriesPorEstructura?.[modulo.estructuraCodigo] ?? series} acabados={acabados}
              onActualizarTodos={configuracion.modulos.length > 1
                ? () => { onLimpiarAviso(); edicion.aplicarATodosLosElementos(modulo.id) }
                : null}
              indice={indiceDe(modulo.id)}
              rect={posicionesCerramiento(configuracion).modulos.get(modulo.id)!}
              pendiente={Boolean(edicion.borradores.modulos[modulo.id])} bloqueado={edicion.pendientes}
              preparada={preparada} eliminable={configuracion.modulos.length > 1}
              onChange={(cambios) => edicion.editarModulo(modulo.id, cambios)}
              onQuitarComplemento={(campo) => edicion.quitarComplemento(modulo.id, campo)}
              onActualizar={() => { onLimpiarAviso(); edicion.aplicar('modulos', modulo.id) }}
              onDescartar={() => { onLimpiarAviso(); edicion.descartar('modulos', modulo.id) }}
              onSustituir={() => preparada && onConfiguracion(
                cambiarEstructuraModuloCerramiento(configuracion, modulo.id, preparada))}
              onEliminar={onEliminar} moviendo={mover.moviendo === modulo.id} movible={mover.movible(modulo.id)}
              invisible={esModuloInvisible(modulo)}
              materialesPropios={configuracion.modulos.length > 1 || Boolean(modulo.materiales)}
              onInvisible={() => onConfiguracion(cambiarInvisibleModulo(configuracion, modulo.id, !esModuloInvisible(modulo)))}
              onDisenoPropio={() => { onLimpiarAviso(); onDisenoPropio(modulo.id) }}
              onMover={() => mover.moviendo === modulo.id ? mover.cancelar() : mover.iniciar(modulo.id)} />
          : union && <div className="al-designer-union-editor">
              <EditorUnion catalogoUniones={catalogoUniones} series={seriesContiguasUnion(configuracion, union, generales)} acabados={acabados}
                conTipo={admiteTipoUnion(configuracion, union.id)}
                union={{ ...union, ...edicion.borradores.uniones[union.id] }}
                indice={indiceDe(union.id)}
                pendiente={Boolean(edicion.borradores.uniones[union.id])}
                onSiguienteUnion={configuracion.uniones.length > 1 ? onSiguienteUnion : null}
                onChange={(cambios) => edicion.editarUnion(union.id, cambios)}
                onActualizar={() => edicion.aplicar('uniones', union.id)}
                onActualizarTodas={configuracion.uniones.length > 1 ? () => edicion.aplicarATodasLasUniones(union.id) : null}
                onDescartar={() => edicion.descartar('uniones', union.id)} />
            </div>)}
      {configuracion && modulo && vista === 'cargos' && (
        <PanelCargos key={modulo.id} presupuestoId={presupuestoId} configuracion={configuracion} modulo={modulo} acabados={acabados}
          onEditar={historial.editar} onCompletar={historial.completar} />
      )}
      {configuracion && vista === 'tapajuntas' && (
        <PanelTapajuntas configuracion={configuracion} modelos={complementosCatalogo?.tapajuntas ?? []}
          onCambiar={onConfiguracion} />
      )}
      {configuracion && opciones && (
        <OpcionesCerramiento vista={vista} serie={opciones.serie}
          estructuraCodigo={opciones.estructura} {...catalogos.opcionesCatalogo} />
      )}
    </div>
  )
}
