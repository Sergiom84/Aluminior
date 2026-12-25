/**
 * Tapajuntas de un conjunto, cortado por los tramos de su contorno.
 *
 * Usa la plantilla del tapajuntas (GMT/TAP): un perfil por lado con el margen de
 * su fórmula (`A+2*30`, `L+CAJ+2*30`), que se suma en las esquinas salientes y se
 * resta en las entrantes. Las escuadras son una por esquina (260653: 6 en una L,
 * 4 en la plantilla rectangular). Con cuatro lados es la plantilla tal cual.
 *
 * Desviación: en los dos tramos del escalón de 260653 Productor corta 20 mm menos
 * (la separación de su dibujo); aquí van a la medida real.
 */
import { evaluar } from '../formula.ts'
import { filasElegidasAccesorio } from './compacto.ts'
import { fila, parcialVacio, type DespieceParcial } from './parcial.ts'
import type { AccesorioLineaCatalogo, CatalogoLinea, LadoContorno, TramoContorno } from './tipos.ts'

const LADO_DE_FUNCION: Readonly<Record<string, LadoContorno>> = {
  TAP: 'superior', TAPINF: 'inferior', TAPDE: 'derecha', TAPIZ: 'izquierda',
}
const ESCUADRA = 'ESC'
const ESQUINAS_DE_PLANTILLA = 4

export function despiezarTapajuntasContorno(
  catalogo: CatalogoLinea,
  accesorio: AccesorioLineaCatalogo,
  tramos: readonly TramoContorno[],
): DespieceParcial {
  const r = parcialVacio(), codigo = accesorio.estructura
  const { elegidas, incidencias } = filasElegidasAccesorio(catalogo, accesorio)
  r.incidencias.push(...incidencias)
  if (!tramos.length) r.incidencias.push(`accesorio ${codigo}: conjunto sin contorno`)

  for (const f of elegidas) {
    const articulo = catalogo.articulo(f.articulo!)
    if (!articulo) { r.incidencias.push(`artículo ${f.articulo} ausente del catálogo`); continue }
    const lado = LADO_DE_FUNCION[f.funcion ?? '']
    const base = { origen: 'compacto' as const, articulo: f.articulo!, acabado: accesorio.acabado, funcion: f.funcion }
    if (!lado) {
      if (f.formulaLargo?.trim()) {
        r.incidencias.push(`accesorio ${codigo}: fila ${f.articulo} sin lado conocido`); continue
      }
      const cantidad = f.funcion === ESCUADRA ? f.cantidad * tramos.length / ESQUINAS_DE_PLANTILLA : f.cantidad
      r.filas.push(fila({ ...base, cantidad, largoMm: null }))
      continue
    }
    for (const tramo of tramos.filter(t => t.lado === lado)) {
      let conMargen: number
      try {
        conMargen = evaluar(f.formulaLargo ?? '', { A: tramo.largoMm, L: tramo.largoMm, CAJ: 0 })
      } catch (error) { r.incidencias.push((error as Error).message); break }
      const margen = (conMargen - tramo.largoMm) / 2
      r.filas.push({ ...fila({ ...base, cantidad: f.cantidad,
        largoMm: tramo.largoMm + margen * (tramo.esquinas[0] + tramo.esquinas[1]) }), metrajeExacto: true })
    }
  }
  r.incidencias = [...new Set(r.incidencias)]
  return r
}
