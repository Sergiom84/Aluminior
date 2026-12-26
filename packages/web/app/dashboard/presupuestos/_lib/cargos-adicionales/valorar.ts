/**
 * Valoración en servidor de los cargos adicionales de una línea.
 *
 * El metraje, el importe y la suma son de `@aluminior/core/precios`. Aquí se leen
 * ficha y tarifa, y se bloquea lo que esa regla no cubre: precio por tabla y
 * mínimos o múltiplos de facturación por metro. Nada de eso cuenta como 0 €.
 */
import { and, eq, inArray } from 'drizzle-orm'
import { schema } from '@aluminior/db'
import { normalizarAcabado, precioCargoTrasRecalculo, totalCargos, valorarCargo, type CargoAdicional } from '@aluminior/core/precios'
import type { ClienteEscritura } from '../cliente-db.ts'
import { leerCatalogoPreciosTabla } from '../precios-tabla/index.ts'
import { resolverPrecioArticulo } from '../articulos/valorar-articulo.ts'
import { acabadoTarifable, sinRegla as faltaRegla, textoSinPrecio, textoSinRegla, type Falta } from '../articulos/falta-precio.ts'
import type { CargoEntrada } from './esquema.ts'

export type FilaCargo = Omit<typeof schema.lineasCargos.$inferInsert, 'id' | 'lineaId'>

export type FaltaCargo = Falta & { articulo: string }

export type CargosValorados =
  | { ok: false; error: string }
  | { ok: true; filas: FilaCargo[]; importe: string; aviso: null }
  | { ok: true; filas: FilaCargo[]; importe: null; aviso: string; faltas: FaltaCargo[] }

export async function valorarCargos(
  db: ClienteEscritura, tarifa: number, cargos: readonly CargoEntrada[],
): Promise<CargosValorados> {
  if (!cargos.length) return { ok: true, filas: [], importe: '0.00', aviso: null }
  const codigos = [...new Set(cargos.map(c => c.articuloCodigo))]
  const fichas = new Map((await db.select({
    codigo: schema.articulos.codigo, descripcion: schema.articulos.descripcion, tipoMetraje: schema.articulos.tipoMetraje,
    minimo: schema.articulos.metrajeMinimo, multiploLargo: schema.articulos.metrajeMultiploLargo,
  }).from(schema.articulos).where(inArray(schema.articulos.codigo, codigos))).map(f => [f.codigo, f]))
  const ausente = codigos.find(codigo => !fichas.has(codigo))
  if (ausente) return { ok: false, error: `Cargos Adic.: el artículo ${ausente} no existe` }

  const precios = await db.select({ articulo: schema.articulosPvp.articuloCodigo,
    acabadoCodigo: schema.articulosPvp.acabadoCodigo, precio: schema.articulosPvp.precio })
    .from(schema.articulosPvp)
    .where(and(inArray(schema.articulosPvp.articuloCodigo, codigos), eq(schema.articulosPvp.tarifa, tarifa)))
  const tablas = await leerCatalogoPreciosTabla(db, codigos, tarifa)

  const avisos: string[] = []
  const faltas: FaltaCargo[] = []
  const valorables: CargoAdicional[] = []
  const filas = cargos.map((cargo, indice): FilaCargo => {
    const ficha = fichas.get(cargo.articuloCodigo)!
    const suyos = precios.filter(p => p.articulo === cargo.articuloCodigo)
    const plana = tablas.get(cargo.articuloCodigo)?.precioEnTabla === false
    const tarifado = plana ? resolverPrecioArticulo(suyos, cargo.acabadoCodigo, tarifa).precio : null
    const sinRegla = ficha.tipoMetraje === 'ML' && [ficha.minimo, ficha.multiploLargo].some(v => Number(v ?? 0) !== 0)
    const valorable: CargoAdicional = { ...cargo, tipoMetraje: ficha.tipoMetraje }
    const conPrecio = { ...valorable, precio: precioCargoTrasRecalculo(valorable, tarifado) }
    const resultado = valorarCargo(conPrecio)
    if (sinRegla) avisos.push(`${ficha.codigo}: mínimo o múltiplo de metraje sin regla verificada para cargos`)
    else valorables.push(conPrecio)
    if (sinRegla) faltas.push({ articulo: ficha.codigo, ...faltaRegla('con mínimo o múltiplo sin regla de cálculo') })
    else if (resultado.metraje === null) faltas.push({ articulo: ficha.codigo,
      ...faltaRegla(ficha.tipoMetraje === 'ML' ? 'sin alto' : textoSinRegla(ficha.tipoMetraje)) })
    else if (!resultado.completo) {
      const tarifable = plana ? acabadoTarifable(suyos, cargo.acabadoCodigo) : null
      const acabado = tarifable ?? normalizarAcabado(cargo.acabadoCodigo ?? '')
      faltas.push({ articulo: ficha.codigo, motivo: textoSinPrecio(acabado), tarifable: tarifable !== null,
        pieza: { articulo: ficha.codigo, descripcion: ficha.descripcion, acabado, tipoMetraje: ficha.tipoMetraje, metraje: resultado.metraje } })
    }
    return {
      orden: indice + 1, articuloCodigo: ficha.codigo, descripcion: ficha.descripcion, acabadoCodigo: cargo.acabadoCodigo,
      cantidad: cargo.cantidad, anchoMm: cargo.anchoMm, largoMm: cargo.largoMm, tipoMetraje: ficha.tipoMetraje,
      metraje: resultado.metraje, precio: conPrecio.precio, total: sinRegla ? null : resultado.importe,
      respetarPrecio: cargo.respetarPrecio,
    }
  })
  const total = totalCargos(valorables)
  avisos.push(...total.incidencias)
  return avisos.length || total.importe === null
    ? { ok: true, filas, importe: null, aviso: `Importe incompleto: cargo ${avisos.join('; cargo ')}.`, faltas }
    : { ok: true, filas, importe: total.importe, aviso: null }
}
