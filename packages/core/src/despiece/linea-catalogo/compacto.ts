/**
 * Accesorios de línea (`VAccesorios`): compacto de persiana, mosquitera y
 * tapajuntas. Cada uno es una estructura estándar propia (COM009, PSM001,
 * GMT004…) cuyas filas de plantilla se condicionan con `OPCformulaSelec`:
 * productos de términos `G{grupo}O{opcion}` que deben estar todos marcados
 * (`VOpciones`). Ejemplo COM009: `COMPVAL` a `L × (A+CVI+CVD)` con G1O0 (sin
 * guía central), dos paños con G1O1 y `MOCOMP` de 15 minutos sin condición;
 * GMT004: un perfil por lado (G1..G4) a `A+2*40` o `L+CAJ+2*40`.
 *
 * Medidas contrastadas en EMP0016: el alto de la línea es la ventana (corte MV =
 * Largo, 357/357) y el compacto mide ventana + cajón (`compDtoHuecoSN`, CHM
 * 5.1.2.13.1.1; 357/357). Mosquitera y tapajuntas se miden con la ventana y
 * `CAJ`, el cajón del compacto de la misma línea (0 sin compacto). Variables del
 * compacto: CVI/CVD (vuelos) y CGC (guía central). Un descuento vertical
 * adicional del compacto no tiene caso contrastado: bloquea.
 */

import { evaluar } from '../formula.ts'
import { despiezarGuiasCompacto } from './guias-compacto.ts'
import { fila, parcialVacio, type DespieceParcial } from './parcial.ts'
import type { AccesorioLineaCatalogo, CatalogoLinea, CompactoLineaCatalogo } from './tipos.ts'

const TERMINO = /^G(\d+)O(\d+)$/i

/** Términos `G{g}O{o}` de una fórmula de selección; null si no sigue la gramática observada. */
export function terminosSeleccion(formula: string | null | undefined): { grupo: number; opcion: number }[] | null {
  if (!formula?.trim()) return []
  const terminos = formula.split('*').map(t => TERMINO.exec(t.trim()))
  if (terminos.some(t => !t)) return null
  return terminos.map(t => ({ grupo: Number(t![1]), opcion: Number(t![2]) }))
}

/** Filas de la plantilla del accesorio que sus opciones dejan puestas, con las incidencias. */
export function filasElegidasAccesorio(catalogo: CatalogoLinea, accesorio: AccesorioLineaCatalogo) {
  const incidencias: string[] = [], codigo = accesorio.estructura
  const plantilla = catalogo.plantilla(codigo)
  const elegidas: typeof plantilla[number][] = []
  const nada = (motivo: string) => ({ elegidas: [], incidencias: [motivo] })
  if (!plantilla.length) return nada(`accesorio ${codigo} sin plantilla`)
  const marcadas = new Map<number, Set<number>>()
  for (const o of accesorio.opciones) {
    const t = terminosSeleccion(o)
    if (!t || t.length !== 1) return nada(`accesorio ${codigo}: opción ${o} ilegible`)
    marcadas.set(t[0]!.grupo, (marcadas.get(t[0]!.grupo) ?? new Set()).add(t[0]!.opcion))
  }
  // Un grupo sin opción guardada toma la predeterminada del catálogo, como Productor
  // en los compactos de GRUPO, que no guardan `VOpciones`.
  for (const o of catalogo.opcionesPredeterminadas?.(codigo) ?? []) {
    const t = terminosSeleccion(o)?.[0]
    if (t && !marcadas.has(t.grupo)) marcadas.set(t.grupo, new Set([t.opcion]))
  }
  for (const f of plantilla) {
    const terminos = terminosSeleccion(f.formulaSeleccion)
    if (!terminos) { incidencias.push(`accesorio ${codigo}: selección ${f.formulaSeleccion} ilegible`); continue }
    // Un grupo condicionante sin una única opción marcada no permite decidir la fila.
    const sinDecidir = terminos.find(t => marcadas.get(t.grupo)?.size !== 1)
    if (sinDecidir) { incidencias.push(`accesorio ${codigo}: grupo G${sinDecidir.grupo} sin una opción marcada`); continue }
    if (!terminos.every(t => marcadas.get(t.grupo)!.has(t.opcion))) continue
    if (f.articulo && f.articulo !== '0') elegidas.push(f)
  }
  return { elegidas, incidencias }
}

function despiezarAccesorio(catalogo: CatalogoLinea, accesorio: AccesorioLineaCatalogo,
  contexto: Readonly<Record<string, number>>): DespieceParcial {
  const r = parcialVacio(), codigo = accesorio.estructura
  const { elegidas, incidencias } = filasElegidasAccesorio(catalogo, accesorio)
  r.incidencias.push(...incidencias)
  const medir = (formula: string | null) => {
    if (!formula?.trim()) return null
    try { return evaluar(formula, contexto) } catch (e) { r.incidencias.push((e as Error).message); return null }
  }
  for (const f of elegidas) {
    const articulo = catalogo.articulo(f.articulo)
    if (!articulo) { r.incidencias.push(`artículo ${f.articulo} ausente del catálogo`); continue }
    const porDimensiones = articulo.precioEnTabla === true
    r.filas.push(fila({
      origen: 'compacto', articulo: f.articulo, acabado: accesorio.acabado, cantidad: f.cantidad, funcion: f.funcion,
      largoMm: articulo.tipoMetraje === 'UD' && !porDimensiones ? null : medir(f.formulaLargo),
      anchoMm: articulo.tipoMetraje === 'M2' || porDimensiones ? medir(f.formulaAncho) : null,
    }))
  }
  r.incidencias = [...new Set(r.incidencias)]
  return r
}

export function despiezarCompacto(
  catalogo: CatalogoLinea,
  compacto: CompactoLineaCatalogo,
  ventana: { anchoMm: number; altoMm: number },
): DespieceParcial {
  if (compacto.descuentoVerticalMm) {
    return { ...parcialVacio(), incidencias: [`accesorio ${compacto.estructura}: descuento vertical adicional sin caso contrastado`] }
  }
  const largo = compacto.alturaTotalMm ?? (ventana.altoMm + compacto.altoCajonMm)
  const ancho = compacto.anchoTotalMm ?? ventana.anchoMm + (compacto.descuentoGuiasMm ?? 0)
  // Sin medida escrita la guía central va al centro: con CGC = 0 un paño queda sin anchura.
  const guiaCentral = compacto.posicionGuiaCentralMm ||
    (ancho + compacto.vueloIzquierdoMm - compacto.vueloDerechoMm) / 2
  const r = despiezarAccesorio(catalogo, compacto, {
    A: ancho, L: largo,
    CAJ: compacto.altoCajonMm, CVI: compacto.vueloIzquierdoMm, CVD: compacto.vueloDerechoMm, CGC: guiaCentral })
  const guias = despiezarGuiasCompacto(catalogo, compacto, largo)
  return {
    filas: [...r.filas, ...guias.filas],
    incidencias: [...r.incidencias, ...guias.incidencias],
    avisos: [...r.avisos, ...guias.avisos],
  }
}

/** Mosquitera y tapajuntas: medida de la ventana y cajón del compacto de la línea. */
export function despiezarAccesoriosVentana(
  catalogo: CatalogoLinea,
  accesorios: readonly AccesorioLineaCatalogo[],
  ventana: { anchoMm: number; altoMm: number },
  compacto: CompactoLineaCatalogo | null | undefined,
): DespieceParcial {
  const r = parcialVacio()
  for (const a of accesorios) {
    const p = despiezarAccesorio(catalogo, a, { A: ventana.anchoMm, L: ventana.altoMm, CAJ: compacto?.altoCajonMm ?? 0 })
    r.filas.push(...p.filas); r.incidencias.push(...p.incidencias)
  }
  return r
}
