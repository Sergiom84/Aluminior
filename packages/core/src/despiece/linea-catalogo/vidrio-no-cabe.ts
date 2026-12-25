/**
 * «VIDRIO NO CABE EN HOJA» (artículo 134 de Productor): en una corredera, con un
 * vidrio más grueso que el máximo de la serie (`CorrGrosorVidDA`), los perfiles de
 * hoja que dependen del grosor quedan sin artículo y a 0 €. Marco, vidrio,
 * herrajes, juntas y mano de obra se cobran igual.
 *
 * EMP0016 (13/11/2026): Productor avisa en las 8 correderas que superan el máximo
 * y en ninguna de las 1.343 líneas de otro tipo que también lo superan. Sergio
 * decidió el 24/12/2026 seguir a Productor y no cobrar la hoja.
 */
import type { ArticuloCatalogo, SerieCatalogo } from './tipos.ts'

const CORREDERA = 'C'

export function vidrioNoCabeEnHoja(
  serie: Pick<SerieCatalogo, 'grosorMaximoDoble'>,
  vidrio: Pick<ArticuloCatalogo, 'grosorAcristalar'> | null,
  tipoPerfil: string | null,
): boolean {
  return vidrio !== null && tipoPerfil === CORREDERA
    && serie.grosorMaximoDoble > 0 && vidrio.grosorAcristalar > serie.grosorMaximoDoble
}

/** Un fijo de corredera no tiene hoja: avisa, pero no deja nada sin cobrar. */
export function avisoVidrioNoCabe(grosorMm: number, hojaSinCobrar: boolean): string {
  return `vidrio de ${grosorMm} mm no cabe en la serie${hojaSinCobrar ? ': la hoja se valora a 0 € como en Productor' : ''}`
}
