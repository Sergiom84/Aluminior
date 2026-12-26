/**
 * Artículo suelto sin precio: qué se puede pedir al operador en cada destino.
 *
 * - Tarifa: solo si todo lo que falta es un PVP; con una regla ausente no arreglaría la línea.
 * - Presupuesto: el precio de cada cargo si lo demás se calcula; si no, el PVP manual de la línea.
 */
import type { schema } from '@aluminior/db'
import { clavePrecio, esUnidadPrecioManual } from '@aluminior/core/precios'
import type { ClienteEscritura } from '../cliente-db.ts'
import { precioConCargos } from '../articulos/edicion/cargos.ts'
import { prepararCantidadArticulo } from '../articulos/edicion/importes.ts'
import type { Falta, PiezaSinPvp } from '../articulos/falta-precio.ts'
import type { PrecioSuelto } from '../articulos/precio-suelto.ts'
import type { LineaPendientePrecio, PiezaPendientePrecio } from './tipos.ts'

type Linea = typeof schema.lineas.$inferSelect
type Cabecera = Pick<typeof schema.presupuestos.$inferSelect, 'tarifa' | 'descuentoPp' | 'recargoEquivalencia' | 'retencion'>
type Calculo = Pick<Extract<PrecioSuelto, { ok: true }>, 'descripcion' | 'filas' | 'faltas'>
type DatosLinea = Pick<Linea, 'id' | 'articuloCodigo' | 'acabadoArticuloCodigo' | 'cantidad'>

/** Los documentos con condiciones históricas no admiten recalcular sus importes. */
export const cabeceraAdmitePrecio = (c: Cabecera) =>
  [c.descuentoPp, c.recargoEquivalencia, c.retencion].every(v => v === null || Number(v) === 0)

/** Línea de artículo sin importe y sin condiciones históricas que impidan escribirlo. */
export function admitePrecio(linea: Linea, cabecera: Cabecera): boolean {
  return linea.tipo === 'ARTICULO' && linea.articuloCodigo !== null && linea.precioUnitario === null &&
    prepararCantidadArticulo(linea, Number(linea.cantidad)).ok && cabeceraAdmitePrecio(cabecera)
}

function pedir(faltas: readonly Falta[], cantidad: number, detalle: (p: PiezaSinPvp) => string | undefined): PiezaPendientePrecio[] {
  const porClave = new Map<string, PiezaPendientePrecio>()
  for (const { pieza } of faltas) {
    if (!pieza || !esUnidadPrecioManual(pieza.tipoMetraje)) continue
    const clave = clavePrecio(pieza.articulo, pieza.acabado)
    const previa = porClave.get(clave)
    if (previa) { previa.medida!.metrajes.push(Number(pieza.metraje)); continue }
    porClave.set(clave, { articulo: pieza.articulo, descripcion: pieza.descripcion, acabado: pieza.acabado,
      unidadCatalogo: pieza.tipoMetraje, unidades: [pieza.tipoMetraje], filas: [], detalle: detalle(pieza),
      medida: { metrajes: [Number(pieza.metraje)], cantidad } })
  }
  return [...porClave.values()]
}

export function pendienteArticulo(linea: DatosLinea, calculo: Calculo): LineaPendientePrecio | null {
  const { base, cargos } = calculo.faltas
  const faltas: Falta[] = [...(base ? [base] : []), ...cargos]
  if (!faltas.length) return null
  const codigo = linea.articuloCodigo!
  const cantidad = Number(linea.cantidad)
  const deCargo = `Cargo de ${codigo}`
  const porCargo = !base && cargos.every(c => c.pieza !== null)
  const nombres = [...new Set(calculo.filas.map(f => f.articuloCodigo))]
  const incluye = nombres.length ? ` · incluye ${nombres.length === 1 ? 'el cargo' : 'los cargos'} ${nombres.join(', ')}` : ''
  return {
    lineaId: linea.id, articuloLinea: codigo, aCero: false,
    piezas: faltas.every(f => f.tarifable) ? pedir(faltas, cantidad, p => p === base?.pieza ? undefined : deCargo) : [],
    suelto: {
      motivo: [...(base ? [base.motivo] : []), ...cargos.map(c => `cargo ${c.articulo} ${c.motivo}`)].join('; '),
      pvpManual: !porCargo,
      obra: porCargo ? pedir(cargos, cantidad, () => `${deCargo} · Respetar PVP`) : [{
        articulo: codigo, descripcion: calculo.descripcion, acabado: linea.acabadoArticuloCodigo ?? 'UNI',
        unidadCatalogo: 'UD', unidades: ['UD'], filas: [], detalle: `PVP manual de la línea${incluye}`,
        medida: { metrajes: [1], cantidad } }],
    },
  }
}

export async function leerPendientesArticulo(
  cliente: ClienteEscritura, cabecera: Cabecera, lineas: readonly Linea[],
): Promise<LineaPendientePrecio[]> {
  const pendientes: LineaPendientePrecio[] = []
  for (const linea of lineas) {
    if (!admitePrecio(linea, cabecera)) continue
    const calculo = await precioConCargos(cliente, linea, cabecera.tarifa)
    const pendiente = calculo.ok ? pendienteArticulo(linea, calculo) : null
    if (pendiente) pendientes.push(pendiente)
  }
  return pendientes
}
