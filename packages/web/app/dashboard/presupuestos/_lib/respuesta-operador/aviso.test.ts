import { describe, expect, it, vi } from 'vitest'
import { avisarRespuesta } from './aviso.ts'

const aviso = { correcto: false, referencia: '260101', usuario: 'operador@ejemplo.test', problema: 'No valora', solucion: '', enlace: 'https://app.test/p/1' }
const entorno = { RESEND_API_KEY: 'clave-de-prueba', AVISOS_EMAIL: 'destino@ejemplo.test' }

describe('aviso de respuesta', () => {
  it('sin configurar no llama a nadie', async () => {
    const enviar = vi.fn()
    expect(await avisarRespuesta(aviso, {}, enviar)).toBe('sin-configurar')
    expect(enviar).not.toHaveBeenCalled()
  })

  it('manda el correo con lo que se escribió y el enlace', async () => {
    const enviar = vi.fn().mockResolvedValue(new Response('{}'))
    expect(await avisarRespuesta(aviso, entorno, enviar)).toBe('enviado')
    const cuerpo = JSON.parse(enviar.mock.calls[0]![1].body)
    expect(cuerpo.to).toEqual(['destino@ejemplo.test'])
    expect(cuerpo.subject).toContain('260101')
    expect(cuerpo.text).toContain('No valora')
    expect(cuerpo.text).toContain('(sin contestar)')
    expect(cuerpo.text).toContain('https://app.test/p/1')
  })

  it('un «Sí» también avisa, sin apartados de fallo', async () => {
    const enviar = vi.fn().mockResolvedValue(new Response('{}'))
    await avisarRespuesta({ ...aviso, correcto: true, problema: '' }, entorno, enviar)
    const cuerpo = JSON.parse(enviar.mock.calls[0]![1].body)
    expect(cuerpo.subject).toContain('ha salido bien')
    expect(cuerpo.text).not.toContain('Qué ha salido mal')
  })

  it('un rechazo del proveedor se lanza para registrarlo', async () => {
    const enviar = vi.fn().mockResolvedValue(new Response('', { status: 403 }))
    await expect(avisarRespuesta(aviso, entorno, enviar)).rejects.toThrow('403')
  })
})
