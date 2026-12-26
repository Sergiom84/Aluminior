/**
 * `Cargos Adic.` de los elementos de un cerramiento, en servidor: comprueba lo
 * tecleado y le pone ficha y precio de la tarifa. La regla es la de los cargos
 * de persianas y mosquiteras sueltas (`valorarCargos`); aquí no hay otra.
 */
import { asignarCargosModulo, type CargoModulo, type ConfiguracionCerramiento, type ModuloCerramiento } from '@aluminior/core/estructuras'
import { sumarDecimal } from '@aluminior/core/precios'
import type { ClienteEscritura } from '../cliente-db.ts'
import { leerReglasMetraje } from '../articulos/regla-metraje.ts'
import { listaCargos, mensajesCargos, valorarCargos, type CargoEntrada, type FaltaCargo } from '../cargos-adicionales/index.ts'

const conCargos = (configuracion: ConfiguracionCerramiento) =>
  configuracion.modulos.filter((m): m is ModuloCerramiento & { cargos: readonly CargoModulo[] } => Boolean(m.cargos?.length))

const aEntrada = (c: CargoModulo): CargoEntrada => ({ articuloCodigo: c.articuloCodigo, acabadoCodigo: c.acabadoCodigo,
  cantidad: c.cantidad, anchoMm: c.anchoMm, largoMm: c.largoMm, precio: c.precio, respetarPrecio: c.respetarPrecio })

/** Número con el que la lista del diseñador nombra cada elemento: detrás de cada uno, menos el primero, va su unión. */
const numeroEnLista = (posicion: number) => posicion === 0 ? 0 : posicion * 2 - 1

/** Quita las filas sin artículo y normaliza las demás, o dice qué fila de qué elemento no vale. */
export function limpiarCargos(configuracion: ConfiguracionCerramiento):
  { ok: true; configuracion: ConfiguracionCerramiento } | { ok: false; errores: string[] } {
  const errores: string[] = []
  let limpia = configuracion
  const varios = configuracion.modulos.length > 1
  for (const modulo of conCargos(configuracion)) {
    const filas = modulo.cargos.filter(c => c.articuloCodigo.trim())
    const leidos = listaCargos.safeParse(filas.map(aEntrada))
    if (!leidos.success) {
      const quien = varios ? `Elemento ${numeroEnLista(configuracion.modulos.indexOf(modulo))} · ${modulo.estructuraCodigo}. ` : ''
      errores.push(...mensajesCargos(leidos.error).map(m => `Cargos Adic. ${quien}${m}`))
      continue
    }
    limpia = asignarCargosModulo(limpia, modulo.id, leidos.data.map((c, i) => ({ ...filas[i]!, ...c,
      acabadoCodigo: c.acabadoCodigo ?? '', anchoMm: c.anchoMm ?? '', largoMm: c.largoMm ?? '', precio: c.precio ?? '' })))
  }
  return errores.length ? { ok: false, errores } : { ok: true, configuracion: limpia }
}

export interface FaltaCargoElemento extends FaltaCargo { estructuraCodigo: string }

export type CargosElementos =
  | { ok: false; error: string }
  | { ok: true; configuracion: ConfiguracionCerramiento; faltas: FaltaCargoElemento[]
      /** Suma por unidad de cerramiento; null si falta alguno, nunca un total parcial. */
      importe: string | null; aviso: string | null }

export async function valorarCargosElementos(
  db: ClienteEscritura, tarifa: number, configuracion: ConfiguracionCerramiento,
): Promise<CargosElementos> {
  const modulos = conCargos(configuracion)
  if (!modulos.length) return { ok: true, configuracion, importe: '0.00', aviso: null, faltas: [] }
  const reglas = await leerReglasMetraje(db, modulos.flatMap(m => m.cargos.map(c => c.articuloCodigo)))
  const avisos: string[] = []
  const faltas: FaltaCargoElemento[] = []
  let resuelta = configuracion
  let importe = '0.00'
  for (const modulo of modulos) {
    const r = await valorarCargos(db, tarifa, modulo.cargos.map(c => ({ ...aEntrada(c),
      acabadoCodigo: c.acabadoCodigo || null, anchoMm: c.anchoMm || null, largoMm: c.largoMm || null, precio: c.precio || null })))
    if (!r.ok) return r
    if (r.importe === null) {
      avisos.push(`MODULO ${modulo.id}: ${r.aviso}`)
      faltas.push(...r.faltas.map(f => ({ ...f, estructuraCodigo: modulo.estructuraCodigo })))
    } else importe = sumarDecimal(importe, r.importe, 2)
    resuelta = asignarCargosModulo(resuelta, modulo.id, modulo.cargos.map((c, i) => {
      const fila = r.filas[i]!
      return { ...c, descripcion: fila.descripcion ?? '', tipoMetraje: fila.tipoMetraje,
        regla: reglas.get(fila.articuloCodigo) ?? null,
        precio: c.respetarPrecio ? c.precio : fila.precio == null ? '' : String(Number(fila.precio)) }
    }))
  }
  return { ok: true, configuracion: resuelta, faltas, importe: avisos.length ? null : importe, aviso: avisos.join('; ') || null }
}
