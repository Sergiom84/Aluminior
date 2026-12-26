import { expect, it } from 'vitest'
import { asignarTapajuntasConjunto, ID_TAPAJUNTAS_CONJUNTO, origenInvisible,
  type ResultadoCerramientoV1 } from '@aluminior/core/estructuras'
import { sumarDecimal } from '@aluminior/core/precios'
import { prepararProduccion } from './preparar-produccion.ts'
import { fixtureProduccion } from './produccion.fixture.ts'
import { verificarDespiece } from './verificar-despiece.ts'
import { parametrosProduccion } from './parametros.ts'
import type { DatosProduccion } from './tipos.ts'

const parametros = parametrosProduccion({ barra: '6000', kerf: '0', inicial: '0', final: '0' })
const ARTICULO = 'QA-J04-TAPA'

/** J04 con tapajuntas general: un origen más, cortado por los lados del contorno indicado. */
function conTapajuntas(anchoMm: number, altoMm: number): DatosProduccion {
  const datos = fixtureProduccion()
  const linea = datos.lineas[0]
  const r = linea.resultado as ResultadoCerramientoV1
  r.configuracion = asignarTapajuntasConjunto(r.configuracion, { estructuraCodigo: 'QA-TAPA' })
  linea.configuracion = r.configuracion
  linea.versionConfiguracion = r.configuracion.version
  const base = r.origenes[0]
  const piezas = [anchoMm, altoMm, anchoMm, altoMm].map((largo, ordinal) => ({ ...base.piezas[0], ordinal,
    articuloCodigo: ARTICULO, cantidad: '1', largoCorteMm: String(largo), costeUnitario: '1', costeTotal: '1' }))
  const origen = { ...structuredClone(base), origen: { tipo: 'MODULO' as const, id: ID_TAPAJUNTAS_CONJUNTO },
    codigo: 'QA-TAPA', acristalamiento: [], piezas, coste: { completo: true, importe: '4.0000' } }
  r.origenes = [...r.origenes, origen]
  r.ventaMateriales.importe = sumarDecimal(r.ventaMateriales.importe!, origen.venta.importe!, 2)
  r.costeMateriales.importe = sumarDecimal(r.costeMateriales.importe!, '4', 4)
  linea.piezas = [...linea.piezas, ...piezas.map(p => ({ ...p, id: `tapa-${p.ordinal}`, lineaId: linea.id,
    origenTipo: 'MODULO' as const, origenId: ID_TAPAJUNTAS_CONJUNTO, origenOrdinal: p.ordinal }))]
  datos.articulos = [...datos.articulos, { codigo: ARTICULO, descripcion: 'Tapajuntas sintético',
    apareceEnHojaCorte: true, apareceEnHojaDespiece: true }]
  return datos
}

it('un conjunto con tapajuntas general emite hojas con sus piezas y las medidas exteriores', () => {
  const r = prepararProduccion(conTapajuntas(1960, 800), parametros)
  expect(r.incidencias.filter(i => i.bloqueante)).toEqual([])
  const tapa = r.produccion!.estructuras.find(e => e.referencia!.includes(ID_TAPAJUNTAS_CONJUNTO))!
  expect(tapa.medidasMarco).toEqual({ anchoMm: 1960, altoMm: 800 })
  expect(tapa.palos.map(p => [p.articuloCodigo, p.cantidad, p.largoMm])).toEqual(
    [[ARTICULO, 2, 1960], [ARTICULO, 2, 800], [ARTICULO, 2, 1960], [ARTICULO, 2, 800]])
  expect(r.corte!.resumen.map(g => g.articuloCodigo)).toContain(ARTICULO)
})

it('las medidas son las del contorno visible, no las de la caja con el elemento invisible', () => {
  const datos = conTapajuntas(1200, 800)
  const linea = datos.lineas[0]
  const r = linea.resultado as ResultadoCerramientoV1
  r.configuracion.modulos[1].invisible = true
  r.origenes = r.origenes.map(o => o.origen.id === 'm2' ? origenInvisible(o) : o)
  const suma = (campo: 'venta' | 'coste', escala: number) =>
    r.origenes.reduce((total, o) => sumarDecimal(total, o[campo].importe!, escala), '0')
  r.ventaMateriales.importe = suma('venta', 2)
  r.costeMateriales.importe = suma('coste', 4)
  linea.piezas = linea.piezas.filter(p => p.origenId !== 'm2')
  // Las hojas de un invisible son la T12: aquí solo se miran las medidas del tapajuntas.
  const tapa = verificarDespiece(datos).piezas.filter(p => p.referencia.origenId === ID_TAPAJUNTAS_CONJUNTO)
  expect(tapa.map(p => [p.anchoMm, p.altoMm])).toEqual(Array(4).fill([1200, 800]))
})
