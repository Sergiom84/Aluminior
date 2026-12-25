/** Columna de una pieza: ella y lo que cuelga de ella por debajo, una tras otra. */
import type { ConfiguracionCerramiento, ModuloCerramiento } from './cerramiento.ts'
import { anclajesCerramiento } from './composicion-cerramiento.ts'

/** `corta` detiene la columna antes de la pieza que la cumple. */
export function altoColumnaMm(
  configuracion: ConfiguracionCerramiento, moduloId: string, corta: (pieza: ModuloCerramiento) => boolean = () => false,
): number {
  const porId = new Map(configuracion.modulos.map(m => [m.id, m]))
  const debajo = new Map([...anclajesCerramiento(configuracion)]
    .filter(([, anclaje]) => anclaje.lado === 'abajo')
    .map(([id, anclaje]) => [anclaje.moduloId, { id, unionId: anclaje.unionId }]))
  const grosor = new Map(configuracion.uniones.map(u => [u.id, u.grosorMm]))
  let alto = porId.get(moduloId)?.altoMm ?? 0
  const vistos = new Set([moduloId])
  for (let paso = debajo.get(moduloId); paso && !vistos.has(paso.id); paso = debajo.get(paso.id)) {
    const pieza = porId.get(paso.id)
    if (!pieza || corta(pieza)) break
    vistos.add(paso.id)
    // Con el reparto de Productor la unión no añade alto al conjunto.
    alto += pieza.altoMm + (configuracion.repartoUniones === 'PIEZAS' ? 0 : grosor.get(paso.unionId) ?? 0)
  }
  return alto
}
