/**
 * Longitud que propone Productor para cada unión. La recalcula cada vez que
 * cambia la geometría (0017, 27/12/2026): una unión vertical mide como mucho la
 * columna más corta de las dos piezas que une, cada una con lo que cuelga de
 * ella, y una horizontal el lado común.
 */
import type { ConfiguracionCerramiento } from './cerramiento.ts'
import { anclajesCerramiento } from './composicion-cerramiento.ts'
import { altoColumnaMm } from './columna-piezas.ts'
import { longitudLadoComun } from './medidas-uniones.ts'
import { recorridosUniones } from './recorrido-uniones.ts'

interface UnionPropuesta {
  /** Piezas que junta: si cambian, lo puesto a mano ya no vale. */
  piezas: string
  longitudMm: number
}

function propuestas(configuracion: ConfiguracionCerramiento): ReadonlyMap<string, UnionPropuesta> {
  const salida = new Map<string, UnionPropuesta>()
  if (configuracion.repartoUniones !== 'PIEZAS') return salida
  const modulos = new Map(configuracion.modulos.map(m => [m.id, m]))
  const recorridos = new Map(recorridosUniones(configuracion).map(r => [r.unionId, r.longitudMm]))
  for (const [hijoId, { moduloId, lado, unionId }] of anclajesCerramiento(configuracion)) {
    const padre = modulos.get(moduloId)
    const hijo = modulos.get(hijoId)
    if (!padre || !hijo) continue
    // Sin configurar no hay recorrido: separa las piezas y solo queda el lado común.
    const recorrido = recorridos.get(unionId)
    const longitud = lado === 'abajo'
      ? recorrido ?? longitudLadoComun(padre, hijo, lado)
      : Math.min(recorrido ?? Infinity, altoColumnaMm(configuracion, moduloId), altoColumnaMm(configuracion, hijoId))
    salida.set(unionId, { piezas: `${moduloId}:${lado}:${hijoId}`, longitudMm: Math.round(longitud * 1000) / 1000 })
  }
  return salida
}

/**
 * Lleva cada unión a la longitud propuesta tras un cambio de geometría. La que
 * el operador puso a mano, distinta de la que se le proponía, se respeta.
 */
export function sincronizarLongitudesUniones(
  antes: ConfiguracionCerramiento | null,
  despues: ConfiguracionCerramiento,
): ConfiguracionCerramiento {
  if (!antes || antes === despues) return despues
  const previas = propuestas(antes)
  const nuevas = propuestas(despues)
  const guardadas = new Map(antes.uniones.map(u => [u.id, u.longitudMm]))
  let cambiada = false
  const uniones = despues.uniones.map(union => {
    const nueva = nuevas.get(union.id)
    if (!nueva || nueva.longitudMm === union.longitudMm) return union
    const previa = previas.get(union.id)
    const aMano = previa?.piezas === nueva.piezas &&
      union.longitudMm === guardadas.get(union.id) && union.longitudMm !== previa.longitudMm
    if (aMano) return union
    cambiada = true
    return { ...union, longitudMm: nueva.longitudMm }
  })
  return cambiada ? { ...despues, uniones } : despues
}
