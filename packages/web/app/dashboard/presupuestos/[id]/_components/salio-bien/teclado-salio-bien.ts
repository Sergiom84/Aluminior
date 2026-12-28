type Tecla = { key: string; shiftKey: boolean; ctrlKey: boolean; altKey: boolean; metaKey: boolean }

/** Enter avanza como en una ficha; Mayús+Enter deja escribir otra línea. */
export function accionDeTecla(campo: 'problema' | 'solucion', t: Tecla): 'siguiente' | 'guardar' | null {
  if (t.key !== 'Enter' || t.shiftKey || t.altKey || t.metaKey) return null
  if (t.ctrlKey) return 'guardar'
  return campo === 'problema' ? 'siguiente' : 'guardar'
}

export function clicEnOtraPestana(c: Omit<Tecla, 'key'> & { button: number }): boolean {
  return c.button !== 0 || c.ctrlKey || c.metaKey || c.shiftKey || c.altKey
}
