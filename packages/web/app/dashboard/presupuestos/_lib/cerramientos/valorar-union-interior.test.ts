import { afterEach, expect, it, vi } from 'vitest'
import type { ConfiguracionCerramiento } from '@aluminior/core/estructuras'
import type { ClienteEscritura } from '../cliente-db.ts'
import { valorarEstructura } from '../estructuras/valorar-estructura.ts'
import { valorarCerramiento } from './valorar-cerramiento.ts'

vi.mock('../estructuras/valorar-estructura.ts', () => ({
  valorarEstructura: vi.fn(async () => ({ ok: false, errores: { catalogo: ['sin catálogo en la prueba'] } })),
}))
vi.mock('../estructuras/catalogo-despiece/cargado.ts', () => ({ catalogoDespieceCargado: async () => false }))
vi.mock('../estructuras/materiales-estructura.ts', () => ({ resolverMaterialesEstructura: async () => ({ ok: false, errores: {} }) }))
afterEach(() => vi.clearAllMocks())

const valoradas = async (tipo?: 'INTERIOR') => {
  const ventana = { estructuraCodigo: '2O', altoMm: 1200 }
  const configuracion = {
    version: 3, repartoUniones: 'PIEZAS',
    modulos: [
      { id: 'm1', ...ventana, anchoMm: 1200, compacto: { estructuraCodigo: 'COM009', altoCajonMm: 185, descontarHueco: true } },
      { id: 'm2', ...ventana, anchoMm: 800, anclaje: { moduloId: 'm1', lado: 'derecha', unionId: 'u1' } },
    ],
    uniones: [{ id: 'u1', codigo: 'GMU041', longitudMm: 1200, grosorMm: 60, ...(tipo ? { tipo } : {}) }],
  } as unknown as ConfiguracionCerramiento
  await valorarCerramiento({} as ClienteEscritura, { configuracion, serieCodigo: 'ELEGANTPVC', acabadoCodigo: 'L',
    vidrioCodigo: 'V420GS4', varianteAcristalamiento: '1', tarifa: 1 })
  return vi.mocked(valorarEstructura).mock.calls.map(([, p]) => ({ alto: p.altoMm, persiana: p.compacto?.anchoTotalMm }))
}

// Productor (EMP0016, nDoc 1019 y 1020): una persiana para las dos piezas de una unión interior.
it('la unión interior comparte la persiana y descuenta su cajón a las dos piezas', async () => {
  const [a, b] = await valoradas('INTERIOR')
  expect(a!.persiana).toBe(2000)
  expect(b!.persiana).toBeUndefined()
  expect(b!.alto).toBe(a!.alto)
})

it('la unión exterior deja la persiana y el cajón en su ventana', async () => {
  const [a, b] = await valoradas()
  expect(a!.persiana).toBeUndefined()
  expect(b!.alto).toBe(1200)
})
