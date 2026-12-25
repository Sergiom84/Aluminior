/**
 * Reparto del grosor de las uniones configuradas, observado en Productor
 * (docs/paridad/COMPARATIVA-PRESUPUESTOS-2026-11-01.md y contraste del
 * 02/11/2026): la unión no añade ancho al conjunto. Con `repartoUniones:
 * 'PIEZAS'` recorre la junta y resta la mitad de su grosor, una vez, a cada
 * pieza que toca. En un par aislado el recorrido es el lado común.
 *
 * El ancho sigue otra regla: la unión vertical recorta las dos piezas que une y
 * todo lo que cuelga de ellas ('abajo'), lo toque o no. En las 784 piezas de
 * GRUPO de EMP0016 (copia del 13/11/2026) acierta 681; por contacto, 675.
 * Desviación: si la pieza colgada tiene unión propia en ese mismo lado, solo
 * cuenta la suya. Productor resta las dos en 775, 864 y 1195 (en 1180 no) y con
 * tubo la fila de abajo queda 30 mm corta.
 * La unión vertical mide como mucho la columna más corta de las dos piezas que une,
 * cada una con lo que cuelga de ella: no baja por un fijo que cuelga de otra pieza
 * (nDoc 871, 1116 y 1184). En la copia acierta 372 de 396 uniones verticales, y 62 de
 * las 70 con columnas distintas; el tubo horizontal que cruza no se descuenta siempre.
 * Las uniones interiores reparten su pérdida por igual (tipo-union.ts).
 * El tubo horizontal se corta al ancho ya recortado (nDoc 881, 931, 932 y 948);
 * las uniones finas no siguen una regla clara y conservan la junta entera.
 *
 * Solo con ese campo, que pone crearConfiguracionCerramiento desde el
 * 02/11/2026. Las líneas anteriores, también al editarlas, conservan la
 * geometría con la que se guardaron. La unión sin configurar separa 20 mm,
 * como el diseñador de Productor, y deja la línea sin valorar.
 * El dibujo no cambia: `posicionesCerramiento` sigue acortando el rectángulo
 * de la unión al par anclado.
 */
import type { ConfiguracionCerramiento, ModuloCerramiento } from './cerramiento.ts'
import { anclajesCerramiento, posicionesCerramiento, unionConfigurada, type LadoAnclaje } from './composicion-cerramiento.ts'
import { altoColumnaMm } from './columna-piezas.ts'
import { recorridosUniones } from './recorrido-uniones.ts'
import { bloquesUnionInterior } from './tipo-union.ts'

/** Las uniones finas del catálogo llegan a 2 mm y los tubos empiezan en 40. */
export const GROSOR_TUBO_MM = 20

/** Longitud del lado común entre la pieza y su padre en el anclaje. */
export function longitudLadoComun(
  padre: Pick<ModuloCerramiento, 'anchoMm' | 'altoMm'>,
  hijo: Pick<ModuloCerramiento, 'anchoMm' | 'altoMm'>,
  lado: LadoAnclaje,
): number {
  return lado === 'abajo' ? Math.min(padre.anchoMm, hijo.anchoMm) : Math.min(padre.altoMm, hijo.altoMm)
}

export interface MedidasFabricacionCerramiento {
  modulos: ReadonlyMap<string, { anchoMm: number; altoMm: number }>
  uniones: ReadonlyMap<string, { longitudMm: number }>
}

/** El reparto por lados deja restos binarios que moverían el múltiplo de facturación. */
const sinRuido = (mm: number) => Math.round(mm * 1000) / 1000

interface RecorteLados { izquierda: number; derecha: number }

/**
 * Ancho que pierde cada pieza por sus dos lados. En el lado donde no tiene unión
 * propia pierde lo mismo que la pieza de la que cuelga.
 */
function recortesAncho(configuracion: ConfiguracionCerramiento): ReadonlyMap<string, RecorteLados> {
  const uniones = new Map(configuracion.uniones.map(u => [u.id, u]))
  const anclajes = anclajesCerramiento(configuracion)
  const propio = { izquierda: new Map<string, number>(), derecha: new Map<string, number>() }
  for (const [id, { lado, moduloId, unionId }] of anclajes) {
    const union = uniones.get(unionId)
    if (lado === 'abajo' || !union) continue
    // Sin configurar separa las piezas: no recorta, pero corta la herencia.
    const mitad = unionConfigurada(union) ? union.grosorMm / 2 : 0
    const opuesto = lado === 'derecha' ? 'izquierda' : 'derecha'
    propio[lado].set(moduloId, Math.max(mitad, propio[lado].get(moduloId) ?? 0))
    propio[opuesto].set(id, Math.max(mitad, propio[opuesto].get(id) ?? 0))
  }
  // Uniones interiores: las piezas del bloque pierden lo mismo, a la décima como Productor.
  for (const piezas of bloquesUnionInterior(configuracion)) {
    const suyo = (id: string) => (propio.izquierda.get(id) ?? 0) + (propio.derecha.get(id) ?? 0)
    const parte = Math.round(piezas.reduce((total, id) => total + suyo(id), 0) / piezas.length * 10) / 10
    for (const id of piezas) {
      const antes = suyo(id)
      if (!(antes > 0)) continue
      for (const lado of ['izquierda', 'derecha'] as const) {
        const valor = propio[lado].get(id)
        if (valor !== undefined) propio[lado].set(id, valor * parte / antes)
      }
    }
  }
  const recorte = (moduloId: string, lado: 'izquierda' | 'derecha'): number => {
    const vistos = new Set<string>()
    for (let pieza: string | undefined = moduloId; pieza && !vistos.has(pieza);) {
      vistos.add(pieza)
      const suyo = propio[lado].get(pieza)
      if (suyo !== undefined) return suyo
      const anclaje = anclajes.get(pieza)
      pieza = anclaje?.lado === 'abajo' ? anclaje.moduloId : undefined
    }
    return 0
  }
  return new Map(configuracion.modulos.map(({ id }) => [id, { izquierda: recorte(id, 'izquierda'), derecha: recorte(id, 'derecha') }]))
}

/** Medidas con las que se despieza y valora cada pieza y cada unión. */
export function medidasFabricacionCerramiento(configuracion: ConfiguracionCerramiento): MedidasFabricacionCerramiento {
  const modulos = new Map(configuracion.modulos.map(m => [m.id, { anchoMm: m.anchoMm, altoMm: m.altoMm }]))
  const uniones = new Map(configuracion.uniones.map(u => [u.id, { longitudMm: u.longitudMm }]))
  if (configuracion.repartoUniones !== 'PIEZAS') return { modulos, uniones }
  const recortes = recortesAncho(configuracion)
  for (const [id, { izquierda, derecha }] of recortes) {
    const medidas = modulos.get(id)
    if (medidas) modulos.set(id, { ...medidas, anchoMm: sinRuido(medidas.anchoMm - izquierda - derecha) })
  }
  const grosor = new Map(configuracion.uniones.map(u => [u.id, u.grosorMm]))
  const rects = posicionesCerramiento(configuracion).modulos
  const unidas = new Map([...anclajesCerramiento(configuracion)].map(([id, a]) => [a.unionId, [a.moduloId, id]]))
  for (const recorrido of recorridosUniones(configuracion)) {
    if (recorrido.eje === 'vertical') {
      const columnas = (unidas.get(recorrido.unionId) ?? []).map(id => altoColumnaMm(configuracion, id))
      uniones.set(recorrido.unionId, { longitudMm: Math.min(recorrido.longitudMm, ...columnas) })
      continue
    }
    uniones.set(recorrido.unionId, { longitudMm: recorrido.longitudMm })
    const mitad = (grosor.get(recorrido.unionId) ?? 0) / 2
    if (mitad * 2 >= GROSOR_TUBO_MM) {
      const fin = recorrido.inicioMm + recorrido.longitudMm
      let izquierda = 0
      let derecha = 0
      for (const id of recorrido.modulos) {
        const rect = rects.get(id)
        const recorte = recortes.get(id)
        if (!rect || !recorte) continue
        if (Math.abs(rect.x - recorrido.inicioMm) < 0.05) izquierda = Math.max(izquierda, recorte.izquierda)
        if (Math.abs(rect.x + rect.ancho - fin) < 0.05) derecha = Math.max(derecha, recorte.derecha)
      }
      uniones.set(recorrido.unionId, { longitudMm: recorrido.longitudMm - izquierda - derecha })
    }
    for (const id of recorrido.modulos) {
      const medidas = modulos.get(id)
      if (medidas) modulos.set(id, { ...medidas, altoMm: medidas.altoMm - mitad })
    }
  }
  return { modulos, uniones }
}
