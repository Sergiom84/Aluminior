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

const ventana = { estructuraCodigo: '2O', anchoMm: 1200, altoMm: 1200 }
const compacto = { estructuraCodigo: 'COM009', altoCajonMm: 185, descontarHueco: true }
const alturas = async (cambios: object = {}) => {
  const configuracion = {
    version: 3, repartoUniones: 'PIEZAS',
    modulos: [
      { id: 'm1', ...ventana, compacto: { ...compacto, altoCajonMm: 155 } },
      { id: 'm2', ...ventana, compacto: { ...compacto, ...cambios }, anclaje: { moduloId: 'm1', lado: 'derecha', unionId: 'u1' } },
      { id: 'm3', ...ventana, anclaje: { moduloId: 'm2', lado: 'abajo', unionId: 'u2' } },
    ],
    uniones: [
      { id: 'u1', codigo: 'GMU041', longitudMm: 1200, grosorMm: 60 },
      { id: 'u2', codigo: 'GMU040', longitudMm: 1200, grosorMm: 40 },
    ],
  } as unknown as ConfiguracionCerramiento
  await valorarCerramiento({} as ClienteEscritura, { configuracion, serieCodigo: 'ELEGANTPVC', acabadoCodigo: 'L',
    vidrioCodigo: 'V420GS4', varianteAcristalamiento: '1', tarifa: 1 })
  return vi.mocked(valorarEstructura).mock.calls.map(([, p]) => p.compacto?.alturaTotalMm)
}

// Productor, presupuesto 260673 (24/12/2026).
it('la persiana cubre la columna cuando otra ventana cuelga de la suya', async () => {
  expect(await alturas()).toEqual([undefined, 2215, undefined])
})

it('la altura escrita a mano manda; sin descontar del hueco se suma el cajón', async () => {
  expect((await alturas({ alturaTotalMm: 2300 }))[1]).toBe(2300)
  vi.clearAllMocks()
  expect((await alturas({ descontarHueco: false }))[1]).toBe(2585)
})
