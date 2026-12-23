/** Código visible de una línea: el de su única estructura, o GRUPO si es un conjunto. */
export function codigoCerramiento(configuracion: Record<string, unknown> | null | undefined): string {
  const modulos = configuracion?.modulos
  const unico = Array.isArray(modulos) && modulos.length === 1
    ? (modulos[0] as { estructuraCodigo?: unknown } | null)?.estructuraCodigo : null
  return typeof unico === 'string' && unico ? unico : 'GRUPO'
}
