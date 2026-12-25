/**
 * Orden y materiales efectivos de los orígenes de un cerramiento: primero los
 * módulos y después las uniones, cada uno con la serie que le corresponde.
 *
 * La unión no hereda el vidrio general porque no lleva vidrio propio; su serie
 * sí puede ser distinta de la del primer módulo, como en los GRUPO históricos
 * que unen dos series (docs/paridad/EVIDENCIA-E2-UNION-SERIE-2026-10-19.md).
 * Módulos y uniones pueden llevar acabado propio (260289: PSU006 en L dentro
 * de un GRUPO en VS); sin él heredan el de la línea.
 */
import { accesorioTapajuntasConjunto, contornoCerramiento, ID_TAPAJUNTAS_CONJUNTO, materialesEfectivos,
  serieEfectivaUnion, type ConfiguracionCerramiento, type MaterialEfectivo,
  type MaterialesGenerales } from '@aluminior/core/estructuras'
import type { AccesorioLineaCatalogo, TramoContorno } from '@aluminior/core/despiece'

export interface OrigenGeometria {
  tipo: 'MODULO' | 'UNION'
  id: string
  codigo: string
  anchoMm: number
  altoMm: number
  materiales: Record<'serieCodigo' | 'vidrioCodigo' | 'acabadoCodigo' | 'acabadoAccesoriosCodigo', MaterialEfectivo>
  /** Solo el tapajuntas del conjunto, que se corta por los tramos del contorno. */
  contorno?: { accesorio: AccesorioLineaCatalogo; tramos: readonly TramoContorno[] }
}

/** Elemento sin posición: mide el exterior del conjunto y hereda serie y acabado de la línea. */
function origenTapajuntas(configuracion: ConfiguracionCerramiento, generales: MaterialesGenerales): OrigenGeometria[] {
  if (!configuracion.tapajuntas) return []
  const { anchoMm, altoMm, tramos } = contornoCerramiento(configuracion)
  const accesorio = accesorioTapajuntasConjunto(configuracion.tapajuntas, generales.acabadoCodigo)
  const heredados = materialesEfectivos({}, generales)
  return [{
    tipo: 'MODULO', id: ID_TAPAJUNTAS_CONJUNTO, codigo: configuracion.tapajuntas.estructuraCodigo,
    anchoMm, altoMm, contorno: { accesorio, tramos },
    materiales: { ...heredados, vidrioCodigo: { valor: null, origen: 'elemento' },
      acabadoCodigo: { valor: accesorio.acabado, origen: configuracion.tapajuntas.acabadoCodigo ? 'elemento' : 'general' } },
  }]
}

export function origenesGeometriaCerramiento(
  configuracion: ConfiguracionCerramiento,
  generales: MaterialesGenerales,
): OrigenGeometria[] {
  return [
    ...configuracion.modulos.map((modulo): OrigenGeometria => ({
      tipo: 'MODULO', id: modulo.id, codigo: modulo.estructuraCodigo,
      anchoMm: modulo.anchoMm, altoMm: modulo.altoMm,
      materiales: materialesEfectivos(modulo, generales),
    })),
    ...configuracion.uniones.map((union): OrigenGeometria => {
      const propia = union.materiales?.serieCodigo?.trim()
      const valor = serieEfectivaUnion(configuracion, union, generales)
      const { acabadoCodigo, acabadoAccesoriosCodigo } = materialesEfectivos(union, generales)
      return {
        tipo: 'UNION', id: union.id, codigo: union.codigo,
        anchoMm: union.grosorMm, altoMm: union.longitudMm,
        materiales: {
          serieCodigo: { valor, origen: propia ? 'elemento' : 'general' },
          vidrioCodigo: { valor: null, origen: 'elemento' },
          acabadoCodigo, acabadoAccesoriosCodigo,
        },
      }
    }),
    ...origenTapajuntas(configuracion, generales),
  ]
}
