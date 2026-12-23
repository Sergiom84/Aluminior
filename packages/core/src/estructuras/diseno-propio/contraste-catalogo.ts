/**
 * Comprueba que el diseño sembrado de una estructura da las mismas piezas que su
 * despiece de catálogo. Si no, abrir `Diseño específico` cambiaría el material y
 * el precio sin que nadie lo pidiera.
 */
import { generarPlantillaDisenoPropio } from '../../despiece/diseno-propio/index.ts'
import type { ModuloCerramiento } from '../cerramiento.ts'
import type { PlantillaDiseno } from '../diseno.ts'
import { sembrarDesdePlantilla } from './sembrar.ts'

export interface PiezaCatalogo {
  componente: string | null
  tipoHoja: string | null
  grupoIzquierdo: string | null
  grupoDerecho: string | null
}

/** Piezas distintas por componente, hoja y perfiles vecinos; las medidas dependen de la línea. */
const firma = (piezas: readonly PiezaCatalogo[]) => [...new Set(piezas.filter(p => p.componente)
  .map(p => [p.componente, p.tipoHoja, p.grupoIzquierdo, p.grupoDerecho].map(v => v?.trim() || '-').join('|')))].sort().join('\n')

export function disenoReproduceCatalogo(plantilla: PlantillaDiseno, catalogo: readonly PiezaCatalogo[]): boolean {
  const modulo = { estructuraCodigo: plantilla.codigo, anchoMm: plantilla.anchoMm, altoMm: plantilla.altoMm } as ModuloCerramiento
  const diseno = sembrarDesdePlantilla(plantilla, modulo)
  const generada = diseno && generarPlantillaDisenoPropio({ nodos: diseno.nodos })
  return Boolean(generada?.ok && firma(generada.filas) === firma(catalogo))
}
