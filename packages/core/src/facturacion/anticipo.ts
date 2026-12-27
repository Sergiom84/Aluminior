/**
 * Anticipo facturado (F4). Contrato de facturas, apartados 5.2 y 13.
 *
 * El cobro a cuenta, IVA incluido, se factura con una línea `CAC`; al facturar
 * el albarán esa base se resta con otra línea `CAC` de cantidad −1.
 */
import {
  compararDecimal, dividirDecimal, multiplicarDecimal, restarDecimal, signoDecimal, sumarDecimal, type Decimal,
} from '../precios/decimal.ts'
import { calcularImportes, type ImportesDocumento } from './importes.ts'

export const CODIGO_ANTICIPO = 'CAC'

/**
 * Base = cobro / (1 + IVA), redondeada; IVA y total como en cualquier factura.
 * Con algunos importes el total queda a un céntimo del cobro (100,00 da 99,99):
 * no hay ningún caso que diga qué hace Productor.
 */
export function importesAnticipo(cobro: Decimal, tipoIva: Decimal): ImportesDocumento {
  const base = dividirDecimal(multiplicarDecimal(cobro, '100', 2), sumarDecimal('100', tipoIva, 2), 2)
  return calcularImportes([base], '0', tipoIva)
}

/** El importe de la línea que resta el anticipo. */
export const enNegativo = (importe: Decimal): Decimal => restarDecimal('0', importe, 2)

/** Documento que nombra la línea `CAC`: donde se apuntó el cobro, o la factura del anticipo. */
export type OrigenAnticipo = 'Presupuesto' | 'Pedido' | 'Albarán' | 'Factura de Venta'

/** `COBRO A CUENTA SEGÚN Presupuesto, Nº 260632,FECHA 26/11/2026, OBRA …`, con los espacios de Productor. */
export function textoAnticipo(origen: {
  readonly documento: OrigenAnticipo; readonly numero: number; readonly fecha: string; readonly obra: string | null
}): string {
  const fecha = origen.fecha.split('-').reverse().join('/')
  return `COBRO A CUENTA SEGÚN ${origen.documento}, Nº ${origen.numero},FECHA ${fecha}, OBRA ${origen.obra ?? ''}`.trimEnd()
}

export interface AnticipoFacturado {
  readonly numero: number
  readonly baseImponible: Decimal
  readonly tipoIva: Decimal
  readonly clienteCodigo: string
}

/** Documento en el que habrá que restar el anticipo. */
export interface DestinoAnticipo {
  readonly descuentoPorc: Decimal
  readonly tipoIva: Decimal
  readonly baseImponible: Decimal
  /** Null si todavía no tiene cliente con ficha. */
  readonly clienteCodigo: string | null
}

/** Motivo por el que los anticipos no se pueden restar en ese documento; null si se pueden. */
export function motivoAnticipoIncompatible(
  anticipos: readonly AnticipoFacturado[], destino: DestinoAnticipo,
): string | null {
  if (!anticipos.length) return null
  if (signoDecimal(destino.descuentoPorc) !== 0) return 'Con anticipo facturado no se admite descuento general'
  for (const a of anticipos) {
    if (compararDecimal(a.tipoIva, destino.tipoIva) !== 0) {
      return `El IVA no coincide con el de la factura de anticipo ${a.numero}`
    }
    if (destino.clienteCodigo && destino.clienteCodigo !== a.clienteCodigo) {
      return `La factura de anticipo ${a.numero} es de otro cliente`
    }
  }
  const anticipado = anticipos.reduce((suma, a) => sumarDecimal(suma, a.baseImponible, 2), '0.00')
  return compararDecimal(anticipado, destino.baseImponible) > 0
    ? 'El anticipo supera la base imponible del documento' : null
}

/** Total de una línea escrita a mano: cantidad × precio, redondeado una vez. */
export const totalLineaManual = (cantidad: Decimal, precio: Decimal): Decimal =>
  multiplicarDecimal(cantidad, precio, 2)
