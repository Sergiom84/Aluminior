/**
 * Texto de la línea de cantidad 0 que nombra el presupuesto de origen, con los
 * mismos espacios que Productor:
 * `Presupuesto Nº 260632 Rev. 0  Fecha: 26/11/2026   Ref/Obra: …`
 */
export function notaPresupuesto(origen: {
  readonly numero: number; readonly revision: number; readonly fecha: string; readonly obra: string | null
}): string {
  const [anyo, mes, dia] = origen.fecha.split('-')
  return `Presupuesto Nº ${origen.numero} Rev. ${origen.revision}  Fecha: ${dia}/${mes}/${anyo}   Ref/Obra: ${origen.obra ?? ''}`.trimEnd()
}
