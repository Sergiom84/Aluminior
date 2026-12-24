import {
  esConfiguracionCerramiento, esModuloInvisible, type ConfiguracionCerramiento, type UnionVisual,
} from '@aluminior/core/estructuras'
import type { Borradores } from '../use-borradores-cerramiento.ts'
import { entradasCerramiento } from './lista-elementos.tsx'

/** Por qué el cerramiento aún no se puede guardar, nombrando el elemento; null si se puede. */
export function motivoSinGuardar(configuracion: ConfiguracionCerramiento | null, borradores: Borradores,
  catalogo: readonly UnionVisual[]): string | null {
  if (!configuracion) return 'Falta elegir una estructura.'
  for (const { tipo, id, indice } of entradasCerramiento(configuracion)) {
    if (tipo === 'union') {
      if (borradores.uniones[id]) return `Unión ${indice}: hay cambios sin aplicar.`
      continue
    }
    const borrador = borradores.modulos[id]
    if (!borrador) continue
    const nombre = `Elemento ${indice} · ${configuracion.modulos.find(m => m.id === id)!.estructuraCodigo}`
    const faltan = [Number.isNaN(borrador.anchoMm) && 'el ancho', Number.isNaN(borrador.altoMm) && 'el alto'].filter(Boolean)
    return faltan.length ? `${nombre}: falta ${faltan.join(' y ')}.` : `${nombre}: hay cambios sin aplicar.`
  }
  return esConfiguracionCerramiento(configuracion, catalogo) ? null : 'Revisa las medidas y las uniones del cerramiento.'
}

/**
 * Elementos cuya serie no resuelve su modelo: se guardarían sin importe. Sin datos
 * de la estructura, o si ninguna serie le sirve, no se avisa de nada.
 */
export function seriesQueNoSirven(configuracion: ConfiguracionCerramiento | null, serieGeneral: string,
  porEstructura: Readonly<Record<string, readonly string[]>> | undefined): string[] {
  if (!configuracion || !porEstructura) return []
  return entradasCerramiento(configuracion).flatMap(({ tipo, id, indice }) => {
    const modulo = tipo === 'modulo' && configuracion.modulos.find(m => m.id === id)
    if (!modulo || esModuloInvisible(modulo)) return []
    const serie = modulo.materiales?.serieCodigo || serieGeneral
    const validas = porEstructura[modulo.estructuraCodigo]
    if (!serie || !validas?.length || validas.includes(serie)) return []
    return [`Elemento ${indice} · ${modulo.estructuraCodigo}: la serie ${serie} no sirve para este modelo.`]
  })
}
