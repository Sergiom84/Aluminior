/** Artículo suelto o cargo sin precio, resuelto por las dos vías del aviso. No deja datos. */
import { afterAll, describe, expect, it } from 'vitest'
import { and, asc, eq } from 'drizzle-orm'
import { crearDb, schema } from '@aluminior/db'
import { urlDePruebasValidada } from '@aluminior/db/pruebas'
import type { PrecioManual } from '@aluminior/core/precios'
import { esquemaAltaLinea } from '../lineas/esquema-linea.ts'
import { altaLinea } from '../lineas/alta-linea.ts'
import { actualizarArticulo } from '../articulos/edicion/editar.ts'
import { aplicarPreciosLinea, leerPendientesArticulo } from './index.ts'

const db = crearDb(urlDePruebasValidada(process.env.TEST_DATABASE_URL))
type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0]
const TARIFA = 9107
const rollback = new Error('rollback precio artículo')
afterAll(() => db.$client.end({ timeout: 5 }))

async function caso(verificar: (tx: Tx, presupuestoId: string) => Promise<void>) {
  try {
    await db.transaction(async tx => {
      await tx.insert(schema.familias).values(['001', '050', '052', '053', '054'].map(codigo => ({ codigo, descripcion: codigo }))).onConflictDoNothing()
      const fichas = [['COM005', 'M2', '052', '1.500', '5'], ['PSM001', 'M2', '053', '1.250', '0'], ['MOCOMP', 'UD', '054', '0', '0'],
        ['__QA_PERSIANA_052', 'M2', '052', '1.500', '5'], ['PSG100', 'ML', '001', '0', '0'], ['PAN16', 'M2', '050', '0.500', '0'], ['__QA_UD', 'UD', '001', '0', '0']] as const
      for (const [codigo, tipoMetraje, familiaCodigo, metrajeMinimo, multiplo] of fichas) {
        const ficha = { descripcion: codigo, tipoMetraje, familiaCodigo, metrajeMinimo, metrajeMultiploAncho: multiplo, metrajeMultiploLargo: multiplo }
        await tx.insert(schema.articulos).values({ codigo, ...ficha }).onConflictDoUpdate({ target: schema.articulos.codigo, set: ficha })
        const despiece = { generico: false, dobleAcristalamiento: false, grosorAcristalar: '0', incrementosPrecio: false, precioEnTabla: false }
        await tx.insert(schema.articulosDespiece).values({ articuloCodigo: codigo, ...despiece })
          .onConflictDoUpdate({ target: schema.articulosDespiece.articuloCodigo, set: despiece })
      }
      await tx.insert(schema.articulosPvp).values(([['COM005', 'UNI', '78.91'], ['PSM001', 'VS', '75.36'], ['MOCOMP', 'UNI', '0.5'],
        ['PAN16', 'UNI', '63']] as const).map(([articuloCodigo, acabadoCodigo, precio]) => ({ articuloCodigo, acabadoCodigo, precio, tarifa: TARIFA })))
      await verificar(tx, await documento(tx, 990107))
      throw rollback
    })
  } catch (error) { if (error !== rollback) throw error }
}
async function documento(tx: Tx, numero: number) {
  const [p] = await tx.insert(schema.presupuestos).values({ numero, serie: 'ZT', fecha: '2099-01-01',
    nombreLibre: 'CLIENTE SINTÉTICO', tarifa: TARIFA }).returning({ id: schema.presupuestos.id })
  return p!.id
}
const lineasDe = (tx: Tx, id: string) => tx.select().from(schema.lineas).where(eq(schema.lineas.presupuestoId, id)).orderBy(asc(schema.lineas.orden))
const cargosDe = (tx: Tx, id: string) => tx.select().from(schema.lineasCargos).where(eq(schema.lineasCargos.lineaId, id)).orderBy(asc(schema.lineasCargos.orden))
const pvp = (tx: Tx, codigo: string) => tx.select().from(schema.articulosPvp)
  .where(and(eq(schema.articulosPvp.articuloCodigo, codigo), eq(schema.articulosPvp.tarifa, TARIFA)))
const cargo = (articuloCodigo: string, campos: Record<string, unknown> = {}) => ({ articuloCodigo, acabadoCodigo: '',
  cantidad: '1', anchoMm: '', largoMm: '', precio: '', respetarPrecio: false, ...campos })
const PERSIANA = { codigo: 'COM005', acabadoCodigo: 'UNI', anchoMm: '1760', altoMm: '1825' }
const MOSQUITERA = { codigo: 'PSM001', acabadoCodigo: 'I', anchoMm: '900', altoMm: '2145' }
const GUIA = cargo('PSG100', { acabadoCodigo: 'VS', cantidad: '2', largoMm: '1550' })
const PANEL = cargo('PAN16', { largoMm: '2000' })

async function anyadir(tx: Tx, presupuestoId: string, campos: Record<string, string>, cargos: unknown[] = []) {
  const r = await altaLinea(tx as unknown as typeof db, esquemaAltaLinea.parse({ presupuestoId, tipo: 'ARTICULO', cantidad: '1',
    ...campos, ...(cargos.length ? { cargosAdicionales: JSON.stringify(cargos) } : {}) }))
  if (!r.ok) throw new Error(JSON.stringify(r))
  return (await lineasDe(tx, presupuestoId)).at(-1)!
}
async function pendientes(tx: Tx, id: string) {
  const [p] = await tx.select().from(schema.presupuestos).where(eq(schema.presupuestos.id, id))
  return leerPendientesArticulo(tx, p!, await lineasDe(tx, id))
}
const poner = (tx: Tx, presupuestoId: string, lineaId: string, destino: 'OBRA' | 'TARIFA',
  ...precios: [string, string, PrecioManual['unidad'], number][]) => aplicarPreciosLinea(tx, { presupuestoId, lineaId, destino,
  precios: precios.map(([articulo, acabado, unidad, precio]) => ({ articulo, acabado, unidad, precio })) })

describe('artículo suelto sin precio', () => {
  it('en la tarifa: da de alta el PVP y la línea sale por cálculo', () => caso(async (tx, id) => {
    const l = await anyadir(tx, id, { ...MOSQUITERA, cantidad: '2' })
    expect(l.valoracionCompleta).toBe(false)
    expect(await pendientes(tx, id)).toMatchObject([{ articuloLinea: 'PSM001', suelto: { motivo: 'sin precio en I', pvpManual: true,
      obra: [{ articulo: 'PSM001', unidadCatalogo: 'UD', detalle: 'PVP manual de la línea' }] },
      piezas: [{ articulo: 'PSM001', acabado: 'I', unidadCatalogo: 'M2', medida: { metrajes: [1.93], cantidad: 2 } }] }])
    expect(await poner(tx, id, l.id, 'TARIFA', ['PSM001', 'I', 'M2', 75.36])).toMatchObject({ ok: true })
    expect((await lineasDe(tx, id))[0]).toMatchObject({ precioUnitario: '145.4400', total: '290.88', valoracionCompleta: true, pvpManual: false, avisoValoracion: null })
    expect((await pvp(tx, 'PSM001')).find(f => f.acabadoCodigo === 'I')).toMatchObject({ precio: '75.3600', deUsuario: true })
    expect(await pendientes(tx, id)).toEqual([])
    const [p] = await tx.select().from(schema.presupuestos).where(eq(schema.presupuestos.id, id))
    expect(p!.baseImponible).toBe('290.88')
  }))

  it('solo en este presupuesto: PVP manual sin tocar la tarifa', () => caso(async (tx, id) => {
    const l = await anyadir(tx, id, MOSQUITERA)
    expect(await poner(tx, id, l.id, 'OBRA', ['PSM001', 'I', 'UD', 145.123])).toMatchObject({ ok: false, mensaje: expect.stringContaining('2 decimales') })
    expect(await poner(tx, id, l.id, 'OBRA', ['PSM001', 'I', 'UD', 145])).toMatchObject({ ok: true })
    expect((await lineasDe(tx, id))[0]).toMatchObject({ precioUnitario: '145.0000', valoracionCompleta: true, pvpManual: true })
    expect(await pvp(tx, 'PSM001')).toHaveLength(1)
  }))

  it('un artículo por unidad sin acabado se tarifa como genérico', () => caso(async (tx, id) => {
    const l = await anyadir(tx, id, { codigo: '__QA_UD', cantidad: '3' })
    expect((await pendientes(tx, id))[0]).toMatchObject({ suelto: { motivo: 'sin precio' }, piezas: [{ acabado: 'UNI', unidadCatalogo: 'UD' }] })
    expect(await poner(tx, id, l.id, 'TARIFA', ['__QA_UD', 'UNI', 'UD', 1.2345])).toMatchObject({ ok: true })
    expect((await lineasDe(tx, id))[0]).toMatchObject({ precioUnitario: '1.2345', total: '3.70' })
  }))

  it('sin regla no ofrece la tarifa ni la acepta', () => caso(async (tx, id) => {
    // Persiana sin montaje contrastado: su m² no es todo el precio.
    const l = await anyadir(tx, id, { codigo: '__QA_PERSIANA_052', acabadoCodigo: 'L', anchoMm: '800', altoMm: '2000', cantidad: '2' })
    expect(await pendientes(tx, id)).toMatchObject([{ piezas: [], suelto: { motivo: 'sin regla de cálculo por m²', pvpManual: true } }])
    expect(await poner(tx, id, l.id, 'TARIFA', ['__QA_PERSIANA_052', 'L', 'M2', 63])).toMatchObject({ ok: false })
    expect(await pvp(tx, '__QA_PERSIANA_052')).toHaveLength(0)
    expect(await poner(tx, id, l.id, 'OBRA', ['__QA_PERSIANA_052', 'L', 'UD', 100.8])).toMatchObject({ ok: true })
    expect((await lineasDe(tx, id))[0]).toMatchObject({ total: '201.60', pvpManual: true })
  }))
})

describe('artículo suelto por medida sin precio', () => {
  it('en la tarifa: el PVP por m² da la línea por cálculo', () => caso(async (tx, id) => {
    await tx.delete(schema.articulosPvp).where(and(eq(schema.articulosPvp.articuloCodigo, 'PAN16'), eq(schema.articulosPvp.tarifa, TARIFA)))
    const l = await anyadir(tx, id, { codigo: 'PAN16', acabadoCodigo: 'L', anchoMm: '500', altoMm: '600', cantidad: '3' })
    expect(l.total).toBeNull()
    expect(await pendientes(tx, id)).toMatchObject([{ piezas: [{ articulo: 'PAN16', unidadCatalogo: 'M2', medida: { metrajes: [0.5], cantidad: 3 } }] }])
    expect(await poner(tx, id, l.id, 'TARIFA', ['PAN16', 'L', 'M2', 63])).toMatchObject({ ok: true })
    expect((await lineasDe(tx, id))[0]).toMatchObject({ precioUnitario: '31.5000', total: '94.50', pvpManual: false })
  }))
})

describe('cargo sin precio', () => {
  it('en la tarifa: el cargo y la línea salen por cálculo', () => caso(async (tx, id) => {
    const l = await anyadir(tx, id, PERSIANA, [GUIA])
    expect(await pendientes(tx, id)).toMatchObject([{ suelto: { motivo: 'cargo PSG100 sin precio en VS', pvpManual: false },
      piezas: [{ articulo: 'PSG100', acabado: 'VS', unidadCatalogo: 'ML', detalle: 'Cargo de COM005', medida: { metrajes: [3.1] } }] }])
    expect(await poner(tx, id, l.id, 'TARIFA', ['PSG100', 'VS', 'ML', 12.48])).toMatchObject({ ok: true })
    expect((await lineasDe(tx, id))[0]).toMatchObject({ precioUnitario: '308.9600', pvpManual: false })
    expect(await cargosDe(tx, l.id)).toMatchObject([{ precio: '12.4800', total: '38.69', respetarPrecio: false }])
  }))

  it('solo en este presupuesto: precio en el cargo, y el resto por cálculo', () => caso(async (tx, id) => {
    const l = await anyadir(tx, id, PERSIANA, [GUIA])
    expect(await poner(tx, id, l.id, 'OBRA', ['PSG100', 'VS', 'ML', 12.48])).toMatchObject({ ok: true })
    expect((await lineasDe(tx, id))[0]).toMatchObject({ precioUnitario: '308.9600', pvpManual: false, valoracionCompleta: true })
    expect(await cargosDe(tx, l.id)).toMatchObject([{ precio: '12.4800', total: '38.69', respetarPrecio: true }])
    expect(await pvp(tx, 'PSG100')).toHaveLength(0)
  }))

  it('sin una medida: solo PVP manual, que incluye y retira los cargos', () => caso(async (tx, id) => {
    const l = await anyadir(tx, id, PERSIANA, [PANEL])
    expect(await pendientes(tx, id)).toMatchObject([{ piezas: [], suelto: { motivo: 'cargo PAN16 sin ancho',
      obra: [{ articulo: 'COM005', detalle: 'PVP manual de la línea · incluye el cargo PAN16' }] } }])
    expect(await poner(tx, id, l.id, 'OBRA', ['COM005', 'UNI', 'UD', 400])).toMatchObject({ ok: true })
    expect((await lineasDe(tx, id))[0]).toMatchObject({ precioUnitario: '400.0000', pvpManual: true })
    expect(await cargosDe(tx, l.id)).toHaveLength(0)
  }))

  it('sin alto falta un dato, no un precio', () => caso(async (tx, id) => {
    await anyadir(tx, id, PERSIANA, [cargo('PSG100', { acabadoCodigo: 'VS' })])
    expect(await pendientes(tx, id)).toMatchObject([{ piezas: [], suelto: { motivo: 'cargo PSG100 sin alto' } }])
  }))

  it('si faltan artículo y cargo, poner solo uno deja la línea pendiente del otro', () => caso(async (tx, id) => {
    const l = await anyadir(tx, id, MOSQUITERA, [GUIA])
    expect((await pendientes(tx, id))[0]!.piezas.map(p => p.articulo)).toEqual(['PSM001', 'PSG100'])
    expect(await poner(tx, id, l.id, 'TARIFA', ['PSM001', 'I', 'M2', 75.36])).toMatchObject({ ok: true })
    expect((await lineasDe(tx, id))[0]).toMatchObject({ precioUnitario: null, valoracionCompleta: false })
    expect((await pendientes(tx, id))[0]!.piezas.map(p => p.articulo)).toEqual(['PSG100'])
  }))
})

describe('límites', () => {
  it('no sustituye un PVP existente ni cambia líneas de otros presupuestos', () => caso(async (tx, id) => {
    const otro = await documento(tx, 990108)
    const ajena = await anyadir(tx, otro, MOSQUITERA)
    const l = await anyadir(tx, id, MOSQUITERA)
    // Alta hecha desde otro sitio con el diálogo ya abierto: manda la existente.
    await tx.insert(schema.articulosPvp).values({ articuloCodigo: 'PSM001', acabadoCodigo: 'I', tarifa: TARIFA, precio: '10' })
    expect(await poner(tx, id, l.id, 'OBRA', ['PSM001', 'I', 'UD', 99])).toMatchObject({ ok: false })
    expect(await poner(tx, id, l.id, 'TARIFA', ['PSM001', 'I', 'M2', 99])).toMatchObject({ ok: true })
    expect((await pvp(tx, 'PSM001')).find(f => f.acabadoCodigo === 'I')).toMatchObject({ precio: '10.0000', deUsuario: false })
    expect((await lineasDe(tx, id))[0]!.precioUnitario).toBe('19.3000')
    expect((await lineasDe(tx, otro))[0]).toEqual(ajena)
    // La otra línea no queda atrapada: se revalora cuando el operador quiera.
    expect(await actualizarArticulo(tx, { presupuestoId: otro, lineaId: ajena.id, cantidad: '1', revalorar: 'si' })).toMatchObject({ ok: true })
    expect((await lineasDe(tx, otro))[0]!.precioUnitario).toBe('19.3000')
  }))

  it('rechaza unidad o artículo distintos, una línea ya valorada y un documento cerrado', () => caso(async (tx, id) => {
    const l = await anyadir(tx, id, MOSQUITERA)
    expect(await poner(tx, id, l.id, 'TARIFA', ['PSM001', 'I', 'UD', 75])).toMatchObject({ ok: false })
    expect(await poner(tx, id, l.id, 'TARIFA', ['COM005', 'I', 'M2', 75])).toMatchObject({ ok: false })
    await tx.update(schema.presupuestos).set({ estado: 'ACEPTADO' }).where(eq(schema.presupuestos.id, id))
    expect(await poner(tx, id, l.id, 'TARIFA', ['PSM001', 'I', 'M2', 75])).toMatchObject({ ok: false })
    expect(await pvp(tx, 'PSM001')).toHaveLength(1)
    await tx.update(schema.presupuestos).set({ estado: 'PENDIENTE' }).where(eq(schema.presupuestos.id, id))
    const valorada = await anyadir(tx, id, PERSIANA)
    expect(await poner(tx, id, valorada.id, 'OBRA', ['COM005', 'UNI', 'UD', 1])).toMatchObject({ ok: false })
    expect((await lineasDe(tx, id))[1]!.precioUnitario).toBe('270.2700')
  }))
})
