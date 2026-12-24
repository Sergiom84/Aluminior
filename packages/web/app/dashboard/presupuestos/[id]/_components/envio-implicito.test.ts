import { describe, expect, it, vi } from 'vitest'
import type { KeyboardEvent } from 'react'
import { aplicarConIntro, frenarEnvioImplicito } from './envio-implicito.ts'

const pulsar = (key: string, tagName: string, defaultPrevented = false) => {
  const preventDefault = vi.fn()
  return { evento: { key, target: { tagName }, defaultPrevented, preventDefault } as unknown as KeyboardEvent<HTMLElement>, preventDefault }
}

describe('Intro en el cerramiento', () => {
  it('en un campo no envía la línea; en un botón sigue pulsándolo', () => {
    const campo = pulsar('Enter', 'INPUT'), boton = pulsar('Enter', 'BUTTON'), letra = pulsar('a', 'INPUT')
    for (const { evento } of [campo, boton, letra]) frenarEnvioImplicito(evento)
    expect(campo.preventDefault).toHaveBeenCalledOnce()
    expect(boton.preventDefault).not.toHaveBeenCalled()
    expect(letra.preventDefault).not.toHaveBeenCalled()
  })

  it('dentro del panel aplica el borrador una sola vez', () => {
    const aplicar = vi.fn()
    aplicarConIntro(aplicar)(pulsar('Enter', 'INPUT').evento)
    aplicarConIntro(aplicar)(pulsar('Enter', 'INPUT', true).evento)
    expect(aplicar).toHaveBeenCalledOnce()
    const sinCambios = pulsar('Enter', 'INPUT')
    aplicarConIntro(null)(sinCambios.evento)
    expect(sinCambios.preventDefault).toHaveBeenCalledOnce()
  })
})
