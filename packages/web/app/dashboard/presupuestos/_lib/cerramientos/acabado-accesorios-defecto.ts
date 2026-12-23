/**
 * Acabado de accesorios de una línea nueva cuando el operador no elige ninguno.
 * EMP0016, documentos desde nDoc 1300 en blanco `L`: Productor guarda `L` en 102 de
 * 114 estructuras simples con compacto y en 82 de 102 sin él; los GRUPO llevan `UNI`.
 */
export function acabadoAccesoriosPorDefecto(acabadoCodigo: string | null | undefined, modulos: number): 'L' | 'UNI' {
  return modulos === 1 && acabadoCodigo === 'L' ? 'L' : 'UNI'
}
