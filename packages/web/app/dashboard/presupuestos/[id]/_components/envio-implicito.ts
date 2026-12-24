import type { KeyboardEvent } from 'react'

/** Intro en un campo de una línea: el navegador lo convierte en pulsar el botón de envío. */
function esIntroEnCampo(evento: KeyboardEvent<HTMLElement>) {
  return evento.key === 'Enter' && !evento.defaultPrevented && (evento.target as HTMLElement).tagName === 'INPUT'
}

/**
 * El cerramiento solo se guarda con su botón: Intro en Ubicación, Vidrio o Cdad.
 * añadía la línea a medio componer y vaciaba el configurador.
 */
export function frenarEnvioImplicito(evento: KeyboardEvent<HTMLElement>) {
  if (esIntroEnCampo(evento)) evento.preventDefault()
}

/** Intro dentro de un panel aplica su borrador, si lo hay, y nunca envía la línea. */
export function aplicarConIntro(aplicar: (() => void) | null) {
  return (evento: KeyboardEvent<HTMLElement>) => {
    if (!esIntroEnCampo(evento)) return
    evento.preventDefault()
    aplicar?.()
  }
}
