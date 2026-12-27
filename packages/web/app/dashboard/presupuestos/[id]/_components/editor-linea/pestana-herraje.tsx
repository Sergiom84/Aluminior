'use client'

import { useEffect, useState } from 'react'
import {
  CATEGORIA_HERRAJE_TODAS, alternarOpcionHerraje, categoriasOpcionesHerraje, estadoOpcionesHerraje,
  filtrarPorCategoriaHerraje, herrajesDeRejilla, seleccionInicialHerraje, type OpcionHerrajeCatalogo,
} from '@aluminior/core/estructuras'
import { opcionesHerrajeDe, type GrupoOpcionesHerraje } from '../../../_lib/acciones.ts'
import { claveCatalogoHerraje, type EstadoCargaCatalogo } from './disponibilidad-catalogos.ts'
import styles from './editor-linea.module.css'

/**
 * Pestaña `Opc.Herraje` (RECON-CERRAMIENTOS.md §5): combo `Herraje`, lista
 * `Categoría`, rejilla `Selec / Opción / Descripción`. Las opciones que no se
 * pueden marcar se resaltan y su casilla queda inactiva.
 *
 * Emite `opcionHerraje` = `conjunto|opción` por cada opción visible marcada;
 * el servidor añade las ocultas por defecto y descarta lo ajeno al catálogo.
 */
export function PestanaHerraje({ serie, estructuraCodigo, onEstadoChange }: {
  serie: string; estructuraCodigo: string; onEstadoChange: (estado: EstadoCargaCatalogo) => void
}) {
  const [grupos, setGrupos] = useState<GrupoOpcionesHerraje[]>([])
  const [marcas, setMarcas] = useState<Record<string, Set<string>>>({})
  const [conjunto, setConjunto] = useState('')
  const [categoria, setCategoria] = useState(CATEGORIA_HERRAJE_TODAS)
  const [cargando, setCargando] = useState(Boolean(serie && estructuraCodigo))
  const [error, setError] = useState(false)
  const [intento, setIntento] = useState(0)
  const clave = claveCatalogoHerraje(serie, estructuraCodigo)
  const estado = cargando ? 'PENDIENTE' : error ? 'ERROR' : 'LISTO'
  useEffect(() => { onEstadoChange({ clave, estado }) }, [clave, estado, onEstadoChange])

  useEffect(() => {
    let vigente = true
    setCargando(Boolean(serie && estructuraCodigo))
    setError(false)
    const cargar = serie && estructuraCodigo
      ? opcionesHerrajeDe(serie, estructuraCodigo)
      : Promise.resolve(null)
    cargar.then((leidos) => {
      if (!vigente) return
      const lista = leidos ?? []
      setGrupos(lista)
      setMarcas(Object.fromEntries(lista.map((g) => [g.conjuntoCodigo, seleccionInicialHerraje(catalogoDe(g))])))
      setConjunto(herrajesDeRejilla(lista.map((g) => g.conjuntoCodigo), serie)[0]?.codigo ?? '')
      setCategoria(CATEGORIA_HERRAJE_TODAS)
    }).catch(() => {
      if (vigente) { setGrupos([]); setError(true) }
    }).finally(() => { if (vigente) setCargando(false) })
    return () => { vigente = false }
  }, [serie, estructuraCodigo, intento])

  const herrajes = herrajesDeRejilla(grupos.map((g) => g.conjuntoCodigo), serie)
  const visibles = (herrajes.find((h) => h.codigo === conjunto)?.conjuntos ?? [])
    .flatMap((codigo) => grupos.filter((g) => g.conjuntoCodigo === codigo))
  const excluyentesDe = (g: GrupoOpcionesHerraje) =>
    new Set(g.categorias?.filter(c => c.excluyentes).map(c => c.codigo) ?? [])
  const estados = filtrarPorCategoriaHerraje(visibles.flatMap((g) =>
    estadoOpcionesHerraje(catalogoDe(g), marcas[g.conjuntoCodigo] ?? new Set(), excluyentesDe(g))
      .map((estado) => ({ ...estado, grupo: g })))
    .sort((a, b) => Number(a.codigo) - Number(b.codigo)), categoria)
  const categorias = categoriasOpcionesHerraje(visibles.flatMap(catalogoDe),
    Object.fromEntries(visibles.flatMap((g) => g.categorias ?? []).map(c => [c.codigo, c.descripcion])))

  const alternar = (g: GrupoOpcionesHerraje, codigo: string) => setMarcas((actual) => ({
    ...actual, [g.conjuntoCodigo]: alternarOpcionHerraje(
      catalogoDe(g), actual[g.conjuntoCodigo] ?? new Set(), codigo, excluyentesDe(g)),
  }))

  return (
    <div>
      {cargando && <p role="status">Cargando opciones de herraje…</p>}
      {error && <p role="alert">
        No se pudieron consultar las opciones de herraje.{' '}
        <button type="button" className="al-command" onClick={() => setIntento(actual => actual + 1)}>Reintentar</button>
      </p>}
      {grupos.flatMap((g) => [...(marcas[g.conjuntoCodigo] ?? [])]
        .filter((codigo) => g.opciones.some((o) => String(Number(o.codigo)) === codigo && !o.oculta))
        .map((codigo) => (
          <input key={`${g.conjuntoCodigo}|${codigo}`} type="hidden" name="opcionHerraje"
            value={`${g.conjuntoCodigo}|${g.opciones.find(o => String(Number(o.codigo)) === codigo)?.codigo ?? codigo}`} />
        )))}

      <div className={styles.filtros}>
        <div>
          <label htmlFor="herrajeConjunto">Herraje</label>
          <select id="herrajeConjunto" value={conjunto} disabled={!herrajes.length}
            onChange={(evento) => { setConjunto(evento.target.value); setCategoria(CATEGORIA_HERRAJE_TODAS) }}>
            {herrajes.map((h) => <option key={h.codigo} value={h.codigo}>{h.codigo}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="herrajeCategoria">Categoría</label>
          <select id="herrajeCategoria" value={categoria} disabled={!visibles.length}
            onChange={(evento) => setCategoria(evento.target.value)}>
            {categorias.map((c) => <option key={c.codigo} value={c.codigo}>{c.etiqueta}</option>)}
          </select>
        </div>
      </div>

      <div className={styles.rejilla}>
        <table aria-label="Opciones de Herraje">
          <thead>
            <tr><th scope="col">Selec.</th><th scope="col">Opción</th><th scope="col">Descripción</th></tr>
          </thead>
          <tbody>
            {estados.map((estado) => (
              <tr key={`${estado.grupo.conjuntoCodigo}|${estado.codigo}`} className={styles.fila} data-bloqueada={!estado.operable}>
                <td>
                  <input type="checkbox" checked={estado.seleccionada} disabled={!estado.operable}
                    aria-label={`${estado.codigo} ${estado.descripcion}`}
                    onChange={() => alternar(estado.grupo, estado.codigo)} />
                </td>
                <td className={styles.codigo}>{estado.codigo}</td>
                <td>{estado.descripcion}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

/**
 * Catálogo completo para core: las ocultas conservan sus marcas para fórmulas.
 */
function catalogoDe(grupo: GrupoOpcionesHerraje): OpcionHerrajeCatalogo[] {
  return grupo.opciones.map((o) => ({
    codigo: o.codigo, descripcion: o.descripcion, porDefecto: o.porDefecto, oculta: o.oculta ?? false, categoria: o.categoria,
    activaSoloSi: o.activaSoloSi, incompatible: o.incompatible,
  }))
}
