/** Número AASSSS: dos cifras de ejercicio y cuatro de orden, sin saltos. */
export function siguienteNumero(fecha: string, maximo: number | null): number | null {
  const primero = (Number(fecha.slice(0, 4)) % 100) * 10000 + 1
  const numero = maximo === null ? primero : maximo + 1
  return numero > primero + 9998 ? null : numero
}

/** Referencia visible. La serie A no lleva prefijo; las demás lo anteponen, como en Productor. */
export function referenciaDocumento(serie: string, numero: number): string {
  return serie === 'A' ? String(numero) : `${serie}${numero}`
}
