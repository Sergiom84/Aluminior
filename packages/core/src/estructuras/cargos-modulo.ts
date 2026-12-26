/**
 * `Cargos Adic.` de un elemento del cerramiento (T10, segunda parte).
 *
 * Evidencia: en EMP0013 a EMP0016 los 15 cargos de conjuntos (`VCargosAd.nLinEstr`)
 * cuelgan de un elemento, ninguno del grupo; ensayo T10 en Productor, C2 a C5:
 * se suman al precio por unidad de la ventana y se multiplican por la cantidad.
 *
 * Aquí solo está lo que se guarda y su forma. El metraje y el importe son de
 * `precios/cargos-adicionales.ts`; ficha y precio de tarifa los pone el servidor.
 */
import type { ReglaMetraje } from '../precios/importe-fila.ts'
import type { ConfiguracionCerramiento } from './cerramiento.ts'
import { composicionExplicita } from './composicion-cerramiento.ts'

/** Un cargo tal como se teclea. Los números son texto con punto decimal; el hueco es texto vacío. */
export interface CargoModulo {
  articuloCodigo: string
  descripcion: string
  /** `ML`, `UD` o `M2`; vacío mientras no se ha leído la ficha. */
  tipoMetraje: string
  acabadoCodigo: string
  cantidad: string
  anchoMm: string
  /** `Alto (mm)` en pantalla, como en Productor. */
  largoMm: string
  precio: string
  respetarPrecio: boolean
  /** Mínimo, múltiplos y recargos de la ficha. El servidor los vuelve a leer al guardar. */
  regla?: ReglaMetraje | null
}

export const MAXIMO_CARGOS = 50
const TEXTOS = ['articuloCodigo', 'descripcion', 'tipoMetraje', 'acabadoCodigo', 'cantidad', 'anchoMm', 'largoMm', 'precio'] as const
const MAXIMO_TEXTO = 500

const finito = (v: unknown) => typeof v === 'number' && Number.isFinite(v)

function reglaValida(v: unknown): boolean {
  if (v === undefined || v === null) return true
  if (typeof v !== 'object') return false
  const r = v as Partial<ReglaMetraje>
  return finito(r.minimo) && finito(r.multiploAnchoCm) && finito(r.multiploLargoCm) && Array.isArray(r.incrementos) &&
    r.incrementos.every(i => i && typeof i === 'object' && (i.tipo === 'MET' || i.tipo === 'MED') &&
      finito(i.desde) && finito(i.hasta) && finito(i.porcentaje))
}

/** Solo la forma: una fila a medio teclear es válida. Los valores los comprueba el servidor al guardar. */
export function cargosModuloValidos(valor: unknown): valor is readonly CargoModulo[] | undefined {
  if (valor === undefined) return true
  return Array.isArray(valor) && valor.length > 0 && valor.length <= MAXIMO_CARGOS && valor.every(c =>
    c !== null && typeof c === 'object' && typeof c.respetarPrecio === 'boolean' && reglaValida(c.regla) &&
    TEXTOS.every(campo => typeof c[campo] === 'string' && c[campo].length <= MAXIMO_TEXTO))
}

/** Sustituye los cargos de un elemento. Sin cargos, el campo desaparece. */
export function asignarCargosModulo(
  configuracion: ConfiguracionCerramiento, id: string, cargos: readonly CargoModulo[],
): ConfiguracionCerramiento {
  const actual = configuracion.modulos.find(modulo => modulo.id === id)
  if (!actual || (!cargos.length && !actual.cargos)) return configuracion
  const base = composicionExplicita(configuracion)
  return { ...base, modulos: base.modulos.map(modulo => {
    if (modulo.id !== id) return modulo
    const { cargos: _anteriores, ...resto } = modulo
    return cargos.length ? { ...resto, cargos } : resto
  }) }
}

/** Todos los cargos del conjunto, en el orden de sus elementos. */
export const cargosDelConjunto = (configuracion: ConfiguracionCerramiento): readonly CargoModulo[] =>
  configuracion.modulos.flatMap(modulo => modulo.cargos ?? [])
