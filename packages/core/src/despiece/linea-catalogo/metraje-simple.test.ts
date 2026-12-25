import { describe, expect, it } from 'vitest'
import { fila } from './parcial.ts'
import { marcarMetrajeSimple } from './metraje-simple.ts'
import type { OrigenFila } from './tipos.ts'

const de = (origen: OrigenFila, articulo: string, funcion: string | null = null) =>
  fila({ origen, articulo, acabado: 'L', cantidad: 1, largoMm: 1150, funcion })
const marcadas = (filas: ReturnType<typeof de>[]) => filas.filter(f => f.metrajeSimple).map(f => f.articulo)

describe('filas que pueden bajar el medio céntimo', () => {
  const ventana = () => [de('plantilla', 'MARCO', 'MV'), de('plantilla', 'MARCO', 'MH'), de('plantilla', 'HOJA', 'HV'),
    de('vidrio', 'VIDRIO'), de('acristalamiento', 'JUNQUILLO', 'JUNQ'), de('acristalamiento', 'GOMA', 'JUNTA'),
    de('asociado', 'HERRAJE'), de('mano-obra', 'MO', 'MO'), de('compacto', 'COMPACTO', 'COMPVAL')]

  it('marca el marco, juntas, herraje, mano de obra y compacto; no la hoja, el vidrio ni el junquillo', () => {
    const filas = ventana()
    marcarMetrajeSimple(filas, true)
    expect(marcadas(filas)).toEqual(['MARCO', 'MARCO', 'GOMA', 'HERRAJE', 'MO', 'COMPACTO'])
  })

  it('en una estructura estándar (uniones) marca todos sus perfiles', () => {
    const filas = [de('plantilla', 'PSESQCOM'), de('plantilla', 'PSH100')]
    marcarMetrajeSimple(filas, false)
    expect(marcadas(filas)).toEqual(['PSESQCOM', 'PSH100'])
  })
})
