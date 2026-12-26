const cola = (fecha: string, obra: string | null) =>
  `Fecha: ${fecha.split('-').reverse().join('/')}   Ref/Obra: ${obra ?? ''}`.trimEnd()

/** `Pedido Nº 260001  Fecha: 03/12/2026   Ref/Obra: …`, delante de la del presupuesto. */
export function notaPedido(origen: {
  readonly numero: number; readonly fecha: string; readonly obra: string | null
}): string {
  return `Pedido Nº ${origen.numero}  ${cola(origen.fecha, origen.obra)}`
}

/**
 * Texto de la línea de cantidad 0 que nombra el presupuesto de origen, con los
 * mismos espacios que Productor:
 * `Presupuesto Nº 260632 Rev. 0  Fecha: 26/11/2026   Ref/Obra: …`
 */
export function notaPresupuesto(origen: {
  readonly numero: number; readonly revision: number; readonly fecha: string; readonly obra: string | null
}): string {
  return `Presupuesto Nº ${origen.numero} Rev. ${origen.revision}  ${cola(origen.fecha, origen.obra)}`
}
