import { compararDecimal, signoDecimal, type Decimal } from '../precios/decimal.ts'
import { calcularImportes, type ImportesDocumento } from './importes.ts'

/** Estados desde los que un presupuesto puede pasar a pedido o albarán. */
const ESTADOS_ENTREGABLES = ['PENDIENTE', 'ACEPTADO', 'ABONADO']

export interface PresupuestoOrigen {
  readonly estado: string
  readonly descuento: Decimal
  readonly tipoIva: Decimal
  readonly baseImponible: Decimal
  readonly cuotaIva: Decimal
  readonly total: Decimal
  readonly descuentoPp: Decimal
  readonly recargoEquivalencia: Decimal | null
  readonly retencion: Decimal | null
}

export interface LineaValorable {
  readonly orden: number
  readonly valoracionCompleta: boolean
  readonly precioUnitario: Decimal | null
  readonly total: Decimal | null
}

export type LineaValorada<L extends LineaValorable> = L & {
  readonly precioUnitario: Decimal; readonly total: Decimal
}

export type ResultadoCopia<L extends LineaValorable> =
  | { readonly ok: true; readonly lineas: readonly LineaValorada<L>[]; readonly importes: ImportesDocumento }
  | { readonly ok: false; readonly mensaje: string }

const rechazo = (mensaje: string) => ({ ok: false as const, mensaje })

/**
 * Decide si el presupuesto puede copiarse completo a un pedido o albarán y con qué
 * importes. Lo que el documento no sabe representar se rechaza, nunca se ignora.
 */
export function prepararCopiaPresupuesto<L extends LineaValorable>(
  origen: PresupuestoOrigen, lineas: readonly L[], destino: 'pedido' | 'albarán' = 'albarán',
): ResultadoCopia<L> {
  if (!ESTADOS_ENTREGABLES.includes(origen.estado)) {
    return rechazo(`Un presupuesto ${origen.estado} no puede pasar a ${destino}`)
  }
  if (!lineas.length) return rechazo('El presupuesto no tiene líneas')

  const sinValorar = lineas.filter(l => !l.valoracionCompleta || l.precioUnitario === null || l.total === null)
  if (sinValorar.length) {
    return rechazo(`Hay líneas sin valorar: ${sinValorar.map(l => l.orden).join(', ')}`)
  }
  for (const [nombre, valor] of [['descuento por pronto pago', origen.descuentoPp],
    ['recargo de equivalencia', origen.recargoEquivalencia], ['retención', origen.retencion]] as const) {
    if (valor !== null && signoDecimal(valor) !== 0) {
      return rechazo(`El presupuesto lleva ${nombre}, que todavía no se puede facturar`)
    }
  }

  const valoradas = lineas as readonly LineaValorada<L>[]
  const importes = calcularImportes(valoradas.map(l => l.total), origen.descuento, origen.tipoIva)
  const cuadra = (['baseImponible', 'cuotaIva', 'total'] as const)
    .every(campo => compararDecimal(importes[campo], origen[campo]) === 0)
  if (!cuadra) return rechazo('Los totales del presupuesto no cuadran con sus líneas. Guárdalo de nuevo')
  return { ok: true, lineas: valoradas, importes }
}
