import { describe, expect, it } from 'vitest'
import { destinoCarga } from './destino-carga.ts'

describe('destino explícito del cargador dimensional', () => {
  it('por defecto sólo permite pruebas locales', () => {
    expect(destinoCarga({})).toMatchObject({ ssl: false, resumen: { tipo: 'pruebas locales', host: 'localhost' } })
    expect(() => destinoCarga({ url: 'postgres://usuario:clave@db.example.com/empresa' })).toThrow(/pruebas|efímero/)
    expect(() => destinoCarga({ url: 'postgres://usuario:clave@localhost/empresa' })).toThrow(/pruebas|efímero/)
  })
  it('remoto requiere autorización explícita del destino y TLS, con resumen sin credenciales', () => {
    expect(() => destinoCarga({ remoto: true })).toThrow('--url explícita')
    const d = destinoCarga({ remoto: true, url: 'postgresql://usuario:secreto@db.example.com:6543/empresa' })
    expect(d).toMatchObject({ ssl: 'require', resumen: { tipo: 'remoto', host: 'db.example.com', puerto: '6543', base: 'empresa' } })
    expect(JSON.stringify(d.resumen)).not.toMatch(/usuario|secreto/)
  })
  it('rechaza URL inválida, modo remoto local y parámetros que alteren el destino', () => {
    expect(() => destinoCarga({ remoto: true, url: 'no-es-url' })).toThrow('no válida')
    expect(() => destinoCarga({ remoto: true, url: 'postgres://localhost/empresa' })).toThrow('modo de pruebas')
    expect(() => destinoCarga({ remoto: true, url: 'postgres://db.example.com/empresa?sslmode=disable' })).toThrow('no válido')
  })
})
