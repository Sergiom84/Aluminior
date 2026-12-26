import { asc, eq, inArray } from 'drizzle-orm'
import { schema } from '@aluminior/db'
import type { ClienteEscritura } from '../cliente-db.ts'
import type { ReglaMetraje } from '@aluminior/core/precios'
import { leerReglasMetraje } from '../articulos/regla-metraje.ts'
import type { CargoEntrada } from './esquema.ts'
import type { FilaCargo } from './valorar.ts'

export type CargoGuardado = typeof schema.lineasCargos.$inferSelect

/** Cargos de varias líneas, en el orden en que se teclearon. */
export async function leerCargos(cliente: ClienteEscritura, lineaIds: readonly string[]): Promise<CargoGuardado[]> {
  if (!lineaIds.length) return []
  return cliente.select().from(schema.lineasCargos)
    .where(inArray(schema.lineasCargos.lineaId, [...lineaIds])).orderBy(asc(schema.lineasCargos.orden))
}

/** Sustituye los cargos de la línea. Llamar dentro de la transacción que escribe su precio. */
export async function reemplazarCargos(cliente: ClienteEscritura, lineaId: string, filas: readonly FilaCargo[]) {
  await cliente.delete(schema.lineasCargos).where(eq(schema.lineasCargos.lineaId, lineaId))
  if (filas.length) await cliente.insert(schema.lineasCargos).values(filas.map(fila => ({ ...fila, lineaId })))
}

/** `150.0000` -> `150`: lo guardado con la escala de su columna, como lo teclearía el operador. */
const sinCeros = (valor: string | null) => valor === null ? null
  : valor.includes('.') ? valor.replace(/\.?0+$/, '') : valor

export const aEntrada = (cargo: CargoGuardado): CargoEntrada => ({
  articuloCodigo: cargo.articuloCodigo, acabadoCodigo: cargo.acabadoCodigo, cantidad: sinCeros(cargo.cantidad)!,
  anchoMm: sinCeros(cargo.anchoMm), largoMm: sinCeros(cargo.largoMm), precio: sinCeros(cargo.precio),
  respetarPrecio: cargo.respetarPrecio,
})

/** Cargos por línea con la forma de la tabla editable: los huecos son texto vacío. */
export async function cargosEnPantalla(cliente: ClienteEscritura, lineaIds: readonly string[]) {
  const porLinea = new Map<string, ReturnType<typeof enPantalla>[]>()
  const cargos = await leerCargos(cliente, lineaIds)
  const reglas = await leerReglasMetraje(cliente, cargos.map(c => c.articuloCodigo))
  for (const cargo of cargos)
    porLinea.set(cargo.lineaId, [...(porLinea.get(cargo.lineaId) ?? []), enPantalla(cargo, reglas.get(cargo.articuloCodigo) ?? null)])
  return porLinea
}

function enPantalla(cargo: CargoGuardado, regla: ReglaMetraje | null) {
  const e = aEntrada(cargo)
  return { articuloCodigo: e.articuloCodigo, descripcion: cargo.descripcion ?? '', tipoMetraje: cargo.tipoMetraje,
    acabadoCodigo: e.acabadoCodigo ?? '', cantidad: e.cantidad, anchoMm: e.anchoMm ?? '', largoMm: e.largoMm ?? '',
    regla, precio: e.precio ?? '', respetarPrecio: e.respetarPrecio }
}
