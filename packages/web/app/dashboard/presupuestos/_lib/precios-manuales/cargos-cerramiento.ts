/** Precio pendiente en los `Cargos Adic.` de los elementos de un cerramiento. */
import { asignarCargosModulo, type ConfiguracionCerramiento, type ResultadoCerramientoV1 } from '@aluminior/core/estructuras'
import { clavePrecio, esUnidadPrecioManual, type PrecioManual } from '@aluminior/core/precios'
import { valorarCargosElementos } from '../cerramientos/cargos-elementos.ts'
import type { ClienteEscritura } from '../cliente-db.ts'
import type { PiezaPendientePrecio } from './tipos.ts'

/** Los cargos a los que solo les falta el precio, agrupados por artículo y acabado. */
export async function piezasDeCargos(
  cliente: ClienteEscritura, resultado: ResultadoCerramientoV1, cantidad: number,
): Promise<PiezaPendientePrecio[]> {
  const r = await valorarCargosElementos(cliente, resultado.tarifa, resultado.configuracion)
  if (!r.ok) return []
  const porClave = new Map<string, PiezaPendientePrecio>()
  for (const { pieza, tarifable, estructuraCodigo } of r.faltas) {
    if (!pieza || !esUnidadPrecioManual(pieza.tipoMetraje)) continue
    const clave = clavePrecio(pieza.articulo, pieza.acabado)
    const previa = porClave.get(clave)
    if (previa) { previa.medida!.metrajes.push(Number(pieza.metraje)); continue }
    porClave.set(clave, { articulo: pieza.articulo, descripcion: pieza.descripcion, acabado: pieza.acabado,
      unidadCatalogo: pieza.tipoMetraje, unidades: [pieza.tipoMetraje], filas: [], detalle: `Cargo de ${estructuraCodigo}`,
      medida: { metrajes: [Number(pieza.metraje)], cantidad }, ...(tarifable ? {} : { soloObra: true as const }) })
  }
  return [...porClave.values()]
}

/** Precio solo para esta línea: va en el cargo, con `Respetar PVP`. No toca un cargo que ya tiene precio. */
export function ponerPreciosCargos(
  configuracion: ConfiguracionCerramiento, precios: readonly PrecioManual[],
): ConfiguracionCerramiento {
  const puestos = new Map(precios.map(p => [clavePrecio(p.articulo, p.acabado), p]))
  return configuracion.modulos.reduce((actual, modulo) => modulo.cargos
    ? asignarCargosModulo(actual, modulo.id, modulo.cargos.map(cargo => {
        const puesto = cargo.precio ? undefined : puestos.get(clavePrecio(cargo.articuloCodigo, cargo.acabadoCodigo || 'UNI'))
        return puesto?.unidad === cargo.tipoMetraje
          ? { ...cargo, precio: String(Number(puesto.precio.toFixed(4))), respetarPrecio: true } : cargo
      }))
    : actual, configuracion)
}
