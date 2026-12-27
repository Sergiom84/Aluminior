/**
 * Artículos que el motor pide y no están en el catálogo, leídos de sus textos
 * guardados: así sirve también para las líneas ya valoradas.
 */
export type ClaseFaltante = 'junta' | 'junquillo' | 'vidrio' | 'artículo'
export interface Faltante { codigo: string; clase: ClaseFaltante }

const PATRONES: readonly [RegExp, ClaseFaltante][] = [
  [/junta ([^;:.]+?) sin artículo en catálogo/g, 'junta'],
  [/junquillo ([^;:]+?) ausente del catálogo/g, 'junquillo'],
  [/vidrio ([^;:]+?) ausente del catálogo/g, 'vidrio'],
  [/artículo ([^;:]+?) ausente del catálogo/g, 'artículo'],
  [/(?:^|[;:] )([^;: ]+): artículo ausente del catálogo/g, 'artículo'],
]

export function detectarFaltantes(textos: readonly (string | null | undefined)[]): Faltante[] {
  const porCodigo = new Map<string, Faltante>()
  for (const texto of textos) {
    if (!texto) continue
    for (const [patron, clase] of PATRONES) {
      for (const m of texto.matchAll(patron)) {
        const codigo = m[1]!.trim().toUpperCase()
        // Marca de "sin junquillos" en líneas guardadas: no falta nada.
        if (codigo === 'V1000') continue
        if (!porCodigo.has(codigo)) porCodigo.set(codigo, { codigo, clase })
      }
    }
  }
  return [...porCodigo.values()]
}
