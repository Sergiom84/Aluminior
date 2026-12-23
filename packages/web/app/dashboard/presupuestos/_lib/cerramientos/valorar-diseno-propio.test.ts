import { afterEach, expect, it, vi } from 'vitest'
import { generarPlantillaDisenoPropio, TIPO_COTA, TIPO_NODO, type NodoDiseno } from '@aluminior/core/despiece'
import {
  actualizarDisenoPropioModuloCerramiento, actualizarFiModuloCerramiento, cambiarInclinacionDisenoPropio,
  crearConfiguracionCerramiento, plantillaDiseno, VERSION_COMPOSICION_CERRAMIENTO,
} from '@aluminior/core/estructuras'
import type { ClienteEscritura } from '../cliente-db.ts'
import { valorarEstructura } from '../estructuras/valorar-estructura.ts'
import { valorarCerramiento } from './valorar-cerramiento.ts'

vi.mock('../estructuras/valorar-estructura.ts', () => ({
  valorarEstructura: vi.fn(async () => ({ ok: false, errores: { catalogo: ['sin catálogo en la prueba'] } })),
}))
vi.mock('../estructuras/catalogo-despiece/cargado.ts', () => ({ catalogoDespieceCargado: async () => false }))
afterEach(() => vi.clearAllMocks())

const nodosFijoConTravesano: readonly NodoDiseno[] = [
  { id: 0, tipo: TIPO_NODO.marco, contenidoEn: -1, tipoMarco: 'NOR', cortes: [1, 1, 1, 1] },
  {
    id: 1, tipo: TIPO_NODO.travesano, contenidoEn: 0, posicion: 'HB',
    division: 1, orden: 1, tipoCota: TIPO_COTA.fija, cota: 400, material: 'M', clase: 'V',
  },
  { id: 2, tipo: TIPO_NODO.hueco, contenidoEn: 0, division: 1, orden: 1 },
  { id: 3, tipo: TIPO_NODO.vidrio, contenidoEn: 2, vidrio: null },
  { id: 4, tipo: TIPO_NODO.hueco, contenidoEn: 0, division: 1, orden: 2 },
  { id: 5, tipo: TIPO_NODO.vidrio, contenidoEn: 4, vidrio: 'VCG6' },
]

const nodosCotaVariable: readonly NodoDiseno[] = [
  { id: 0, tipo: TIPO_NODO.marco, contenidoEn: -1, tipoMarco: 'NOR', cortes: [1, 1, 1, 1] },
  {
    id: 1, tipo: TIPO_NODO.travesano, contenidoEn: 0, posicion: 'HB',
    division: 1, orden: 1, tipoCota: TIPO_COTA.variable, cota: 500, simbolo: 'FI', material: 'M', clase: 'V',
  },
  { id: 2, tipo: TIPO_NODO.hueco, contenidoEn: 0, division: 1, orden: 1 },
  {
    id: 3, tipo: TIPO_NODO.hoja, contenidoEn: 2, tipoHoja: 6,
    clase: 'V', cortes: [1, 1, 1, 1], accesorios: ['MI'],
  },
  { id: 4, tipo: TIPO_NODO.vidrio, contenidoEn: 3, vidrio: null },
  { id: 5, tipo: TIPO_NODO.hueco, contenidoEn: 0, division: 1, orden: 2 },
  { id: 6, tipo: TIPO_NODO.vidrio, contenidoEn: 5, vidrio: null },
]

const entrada = {
  serieCodigo: 'GMA350', acabadoCodigo: 'L', vidrioCodigo: 'VCG4',
  varianteAcristalamiento: '2' as const, tarifa: 1,
}

it('deriva `plantillaPropia` desde `modulo.disenoPropio` cuando no se inyecta `plantillasPropias`', async () => {
  const base = crearConfiguracionCerramiento(plantillaDiseno('0')!)
  const configuracion = actualizarDisenoPropioModuloCerramiento(base, 'modulo-1', { nodos: nodosFijoConTravesano })
  await valorarCerramiento({} as ClienteEscritura, { ...entrada, configuracion })

  const esperada = generarPlantillaDisenoPropio({ nodos: nodosFijoConTravesano })
  expect(esperada.ok).toBe(true)
  if (!esperada.ok) throw new Error(esperada.motivo)
  expect(vi.mocked(valorarEstructura).mock.calls[0]?.[1]?.plantillaPropia).toEqual(esperada.filas)
})

it('en `1OFI` escribe la cota variable en la línea (`fiMm`) y al valorar manda la línea sobre el árbol', async () => {
  const nacida = crearConfiguracionCerramiento(plantillaDiseno('1OFI')!)
  expect(nacida.modulos[0]?.fiMm).toBe(300)

  const guardada = actualizarDisenoPropioModuloCerramiento(nacida, 'modulo-1', { nodos: nodosCotaVariable })
  expect(guardada.modulos[0]?.fiMm).toBe(500)
  await valorarCerramiento({} as ClienteEscritura, { ...entrada, configuracion: guardada })
  expect(vi.mocked(valorarEstructura).mock.calls[0]?.[1]?.cotas).toEqual({ FI: 500 })

  vi.clearAllMocks()
  const lineaEn300 = actualizarFiModuloCerramiento(guardada, 'modulo-1', 300)
  expect(lineaEn300.modulos[0]?.disenoPropio?.nodos.some(n => n.simbolo === 'FI' && n.cota === 500)).toBe(true)
  await valorarCerramiento({} as ClienteEscritura, { ...entrada, configuracion: lineaEn300 })
  expect(vi.mocked(valorarEstructura).mock.calls[0]?.[1]?.cotas).toEqual({ FI: 300 })
})

it('con el lado inclinado mide sobre el elemento de fabricación y no cobra el catálogo si no cabe', async () => {
  const base = crearConfiguracionCerramiento(plantillaDiseno('0')!)
  const inclinado = cambiarInclinacionDisenoPropio({ nodos: [nodosFijoConTravesano[0]!, { id: 1, tipo: TIPO_NODO.vidrio, contenidoEn: 0, vidrio: null }] },
    { baja: 'derecha', caidaMm: 300 })
  const configuracion = actualizarDisenoPropioModuloCerramiento(base, 'modulo-1', inclinado)
  await valorarCerramiento({} as ClienteEscritura, { ...entrada, configuracion })
  expect(vi.mocked(valorarEstructura).mock.calls[0]?.[1]?.plantillaPropia?.slice(0, 2).map(f => f.formulaLargo)).toEqual(['1200', '900'])

  vi.clearAllMocks()
  const modulo = configuracion.modulos[0]!
  // El tubo superior resta 60 mm: la caída cabe en la ventana, pero no en lo que se fabrica.
  const justo = { ...configuracion, version: VERSION_COMPOSICION_CERRAMIENTO, modulos: [{ ...modulo, tuboSuperior: 'GMTUB60X60' as const, disenoPropio: cambiarInclinacionDisenoPropio(modulo.disenoPropio!, { baja: 'derecha', caidaMm: 1120 }) }] }
  const resultado = await valorarCerramiento({} as ClienteEscritura, { ...entrada, configuracion: justo as typeof configuracion })
  expect(valorarEstructura).not.toHaveBeenCalled()
  expect(resultado.origenes[0]?.venta).toEqual({ completo: false, importe: null })
  expect(resultado.origenes[0]?.diagnosticos[0]?.detalle).toContain('Diseño específico de 0 sin despiece')
})
