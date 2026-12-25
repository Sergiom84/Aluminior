/**
 * Revalora una línea de cerramiento con sus mismos datos, como si el operador la
 * hubiera reabierto y aceptado. La usan las altas de precio y de artículo.
 */
import { and, eq } from 'drizzle-orm'
import { schema } from '@aluminior/db'
import { CATALOGO_SNAPSHOT, esConfiguracionCerramiento, type ConfiguracionCerramiento, type UnionVisual } from '@aluminior/core/estructuras'
import { dividirDecimal } from '@aluminior/core/precios'
import type { ClienteEscritura } from '../cliente-db.ts'
import { actualizarCerramiento, type ResultadoEdicionCerramiento } from './editar-cerramiento.ts'

export interface EntradaRevaloracion {
  presupuestoId: string
  lineaId: string
  /** Cambia la configuración guardada antes de valorar. */
  cambiar?: (actual: ConfiguracionCerramiento) => ConfiguracionCerramiento
  catalogoUniones?: readonly UnionVisual[]
}

const fallo = (mensaje: string): ResultadoEdicionCerramiento => ({ ok: false, errores: {}, mensaje })

export async function revalorarLinea(db: ClienteEscritura, entrada: EntradaRevaloracion): Promise<ResultadoEdicionCerramiento> {
  const [linea] = await db.select().from(schema.lineas).where(and(
    eq(schema.lineas.id, entrada.lineaId), eq(schema.lineas.presupuestoId, entrada.presupuestoId))).limit(1)
  const [cerramiento] = await db.select().from(schema.lineasCerramiento)
    .where(eq(schema.lineasCerramiento.lineaId, entrada.lineaId)).limit(1)
  if (!linea || !cerramiento) return fallo('La línea no pertenece al presupuesto o no es un cerramiento')
  const configuracion = cerramiento.configuracion
  if (!esConfiguracionCerramiento(configuracion, CATALOGO_SNAPSHOT)) return fallo('La configuración guardada no es válida')
  const variante = cerramiento.varianteAcristalamiento
  if (variante !== '1' && variante !== '2') return fallo('La configuración guardada no es válida')

  const manoObra = await db.select().from(schema.lineasManoObra)
    .where(eq(schema.lineasManoObra.lineaId, entrada.lineaId))
  const colocacion = manoObra.find((h) => h.concepto === 'COLOCACION')
  return actualizarCerramiento(db, {
    presupuestoId: entrada.presupuestoId,
    lineaId: entrada.lineaId,
    configuracionSerializada: JSON.stringify(entrada.cambiar?.(configuracion) ?? configuracion),
    serieCodigo: cerramiento.serieCodigo,
    vidrioCodigo: cerramiento.vidrioCodigo,
    acabadoCodigo: cerramiento.acabadoCodigo,
    acabadoAccesoriosCodigo: configuracion.acabadoAccesoriosCodigo ?? null,
    varianteAcristalamiento: variante,
    referencia: linea.referencia,
    cantidad: Number(linea.cantidad),
    horasFabricacion: manoObra.find((h) => h.concepto === 'FABRICACION_ADICIONAL')?.horas ?? '0',
    horasColocacion: colocacion?.horas ?? '0',
    precioHoraColocacion: colocacion?.horas && colocacion.importe && Number(colocacion.horas) > 0
      ? dividirDecimal(colocacion.importe, colocacion.horas, 2) : null,
    ...(linea.pvpManual && linea.precioUnitario !== null
      ? { precioUnitarioManual: Number(linea.precioUnitario).toFixed(2) } : {}),
    catalogoUniones: entrada.catalogoUniones,
  })
}
