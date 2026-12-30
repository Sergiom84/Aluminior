type Tecla = { key: string; shiftKey: boolean; ctrlKey: boolean; altKey: boolean; metaKey: boolean }

/** Enter es un salto de línea, como en cualquier mensaje; solo Ctrl+Enter guarda. */
export function accionDeTecla(t: Tecla): 'guardar' | null {
  return t.key === 'Enter' && t.ctrlKey && !t.shiftKey && !t.altKey && !t.metaKey ? 'guardar' : null
}

export function clicEnOtraPestana(c: Omit<Tecla, 'key'> & { button: number }): boolean {
  return c.button !== 0 || c.ctrlKey || c.metaKey || c.shiftKey || c.altKey
}
