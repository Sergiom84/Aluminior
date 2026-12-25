/**
 * Tipo de perfil de cada serie (`Conjuntos.TipoPerf`, EMP0016). Es el mismo dato
 * que `Estructuras.TipoPerf`: Productor ofrece a una estructura las series de su
 * tipo. Contrastado el 24/12/2026 con las listas de seis familias en Productor y
 * con 1.771 líneas vendidas, ninguna con tipos distintos.
 */
const SERIES_POR_TIPO: Readonly<Record<string, readonly string[]>> = {
  /** Correderas. */
  C: [
    'CRHP', 'GMALGSL65', 'GMBASTIDOR', 'GMC30056', 'GMC30060', 'GMC300FI', 'GMC300J56', 'GMC300J60',
    'GMC400', 'GMC800', 'GMC800D', 'GMCGOS', 'GMIBIZA', 'GMPC100', 'GMPC100R', 'GMPC110E', 'GMPC110ER',
    'GMPC135E', 'GMPC135ET', 'GMPC135M', 'GMPC135ME', 'GMPC135R', 'GMPC135T', 'GMPC350FI', 'GMPC60',
    'GMPC65', 'GMPC70', 'GMPC76', 'GMPC76R', 'GMPCGOS', 'GMPCM',
  ],
  /** Abatibles y oscilobatientes. */
  A: [
    'ELEGANTPVC', 'GMA100', 'GMA350', 'GMA50', 'GMA5016', 'GMA50R', 'GMA55', 'GMA55C16', 'GMA6016',
    'GMA60RL', 'GMA65', 'GMA65OHS', 'GMA65OPT', 'GMA65OPTC16', 'GMA75', 'GMA75C16', 'GMA76', 'GMA81',
    'GMAP', 'GMAPF',
  ],
  /** Mallorquinas. */
  M: [
    'GMM100', 'GMM350', 'GMM55',
  ],
  /** Plegables. */
  P: [
    'GMPMU', 'GMPU',
  ],
  /** Pivotantes. */
  I: [
    'GMI60RL',
  ],
}

const TIPO_POR_SERIE = new Map(Object.entries(SERIES_POR_TIPO)
  .flatMap(([tipo, series]) => series.map(serie => [serie, tipo] as const)))

/**
 * Series del tipo de la estructura. No restringe si la estructura no tiene tipo
 * ni descarta una serie desconocida.
 */
export function seriesDelTipo(series: readonly string[], tipoEstructura: string | null | undefined): string[] {
  if (!tipoEstructura || !SERIES_POR_TIPO[tipoEstructura]) return [...series]
  return series.filter(serie => (TIPO_POR_SERIE.get(serie) ?? tipoEstructura) === tipoEstructura)
}
