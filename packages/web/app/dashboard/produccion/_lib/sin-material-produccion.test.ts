import { describe, expect, it } from 'vitest'
import { asignarCargosModulo, cambiarInvisibleModulo, despieceDeCargos, medidasCerramiento, origenInvisible,
  resolverOrigenSinUnion, type ResultadoCerramientoV1,
  type ResultadoOrigenCerramiento } from '@aluminior/core/estructuras'
import { sumarDecimal } from '@aluminior/core/precios'
import { prepararProduccion } from './preparar-produccion.ts'
import { fixtureProduccion } from './produccion.fixture.ts'
import { parametrosProduccion } from './parametros.ts'

const parametros = parametrosProduccion({ barra: '6000', kerf: '0', inicial: '0', final: '0' })
type Origen = ResultadoOrigenCerramiento

/** J04 (m1, m2 y u1) con un origen sustituido y sin sus filas de despiece. */
function sustituir(id: string, cambiar: (origen: Origen, r: ResultadoCerramientoV1) => Origen) {
  const datos = fixtureProduccion()
  const linea = datos.lineas[0]
  const r = linea.resultado as ResultadoCerramientoV1
  r.origenes = r.origenes.map(o => o.origen.id === id ? cambiar(o, r) : o)
  for (const [total, campo, escala] of [[r.ventaMateriales, 'venta', 2], [r.costeMateriales, 'coste', 4]] as const) {
    total.completo = r.origenes.every(o => o[campo].completo)
    total.importe = total.completo
      ? r.origenes.reduce((suma, o) => sumarDecimal(suma, o[campo].importe!, escala), '0') : null
  }
  linea.configuracion = r.configuracion
  linea.versionConfiguracion = r.configuracion.version
  Object.assign(linea, medidasCerramiento(r.configuracion))
  linea.piezas = linea.piezas.filter(p => p.origenId !== id)
  return datos
}

function unionU(r: ResultadoCerramientoV1) {
  Object.assign(r.configuracion.uniones[0]!, { codigo: 'U', grosorMm: 1 })
}
const sinUnion = () => sustituir('u1', (origen, r) => {
  unionU(r)
  return resolverOrigenSinUnion({ ...origen, codigo: 'U', diagnosticos: [] },
    { completo: true, precio: 0, cantidades: ['0'] })!
})
const conInvisible = () => sustituir('m2', (origen, r) => {
  r.configuracion = cambiarInvisibleModulo(r.configuracion, 'm2', true)
  return origenInvisible(origen)
})

/** Sin piezas y sin ningún diagnóstico de fabricación: solo la falta de material puede pararlo. */
function sinPiezas(origen: Origen, reglaMaterial: string | null): Origen {
  const diagnosticos = (['VENTA', 'COSTE'] as const).map(ambito =>
    ({ codigo: 'MATERIAL_INCOMPLETO', ambito, bloqueante: true, detalle: 'Receta material vacía' }))
  return { ...origen, reglaMaterial, piezas: [], partidasValoracion: [], acristalamiento: [],
    opcionesHerraje: [], diagnosticos,
    venta: { completo: false, importe: null }, coste: { completo: false, importe: null } }
}

describe('orígenes sin material en las hojas de producción', () => {
  it.each([['la unión SIN UNION', sinUnion, 'u1'], ['el elemento invisible', conInvisible, 'm2']])(
    '%s no bloquea y el resto de elementos sale entero', (_caso, montar, id) => {
      const completo = prepararProduccion(fixtureProduccion(), parametros)
      const r = prepararProduccion(montar(), parametros)
      expect(r.incidencias.filter(i => i.bloqueante)).toEqual([])
      expect(r.produccion).not.toBeNull()
      expect(r.consumos).toEqual(completo.consumos.filter(c => c.referencia.origenId !== id))
    })

  it('el cargo de un elemento invisible sigue en las hojas', () => {
    const datos = conInvisible()
    const linea = datos.lineas[0]
    const r = linea.resultado as ResultadoCerramientoV1
    r.configuracion = asignarCargosModulo(r.configuracion, 'm2', [{ articuloCodigo: 'QA-J04-P', descripcion: '',
      tipoMetraje: 'ML', acabadoCodigo: 'QA-J04-L', cantidad: '1', anchoMm: '', largoMm: '1550', precio: '10',
      respetarPrecio: false }])
    linea.configuracion = r.configuracion
    linea.piezas = [...linea.piezas, ...despieceDeCargos(r).map(({ moduloId, pieza: { ordinal, unidad: _u, ...p } }) =>
      ({ ...p, id: `cargo-${ordinal}`, lineaId: linea.id, origenTipo: 'MODULO', origenId: moduloId,
        origenOrdinal: ordinal }))]
    const cargos = prepararProduccion(datos, parametros).consumos.filter(c => c.referencia.origenId === 'm2')
    expect(cargos.map(c => [c.largoMm, c.cantidadFisica])).toEqual([['1550', 2]])
  })

  it.each([
    ['un elemento sin receta', 'm2', null],
    ['un elemento con receta y sin piezas', 'm2', 'estructura:C2'],
    ['una unión con receta y sin piezas', 'u1', 'estructura:PSU001'],
    ['una unión U no declarada SIN UNION', 'u1', 'estructura:U'],
  ])('%s sigue bloqueando', (_caso, id, regla) => {
    const datos = sustituir(id, (origen, r) => {
      if (regla !== 'estructura:U') return sinPiezas(origen, regla)
      unionU(r)
      return sinPiezas({ ...origen, codigo: 'U' }, regla)
    })
    const r = prepararProduccion(datos, parametros)
    expect(r.estado).toBe('NO_DISPONIBLE')
    expect(r.incidencias.map(i => i.detalle)).toContain(`Material incompleto: ${id}`)
  })
})
