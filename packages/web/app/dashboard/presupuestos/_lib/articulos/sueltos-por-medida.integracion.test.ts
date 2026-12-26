/** Artículos sueltos por metro y m² con los importes de Productor (ensayo T10, empresa 0017). No deja datos. */
import { afterAll, describe, expect, it } from 'vitest'
import { desc, eq } from 'drizzle-orm'
import { crearDb, schema } from '@aluminior/db'
import { urlDePruebasValidada } from '@aluminior/db/pruebas'
import { esquemaAltaLinea } from '../lineas/esquema-linea.ts'
import { altaLinea } from '../lineas/alta-linea.ts'
import { actualizarArticulo } from './edicion/editar.ts'

const db = crearDb(urlDePruebasValidada(process.env.TEST_DATABASE_URL))
type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0]
const TARIFA = 9108
const rollback = new Error('rollback sueltos')
afterAll(() => db.$client.end({ timeout: 5 }))

async function caso(verificar: (tx: Tx, presupuestoId: string) => Promise<void>, conPersiana = false) {
  try {
    await db.transaction(async tx => {
      if (conPersiana) await tx.insert(schema.familias).values({ codigo: '052', descripcion: 'Persianas' }).onConflictDoNothing()
      // Códigos propios: con los reales, las suites en paralelo se bloquean entre sí.
      // código, unidad, familia, mínimo, múltiplo, PVP, recargo de 2 a 2,99 m²
      const fichas = [['__QA_PANEL', 'M2', null, '0.500', '0', '63', false], ['__QA_VIDRIO', 'M2', null, '0.700', '6', '85.37', true],
        ['__QA_V4204', 'M2', null, '0.700', '6', '48', true], ['__QA_TUBO', 'ML', null, '0', '0', '6.03', false],
        ['__QA_BARROTILLO', 'ML', null, '0', '5', '12.98', false], ['__QA_PERSIANA', 'M2', '052', '1.500', '5', '74.65', false],
        ['__QA_ML_MIN', 'ML', null, '1', '0', '10', false]] as const
      for (const [indice, [codigo, tipoMetraje, familiaCodigo, metrajeMinimo, multiplo, precio, incrementosPrecio]] of fichas.entries()) {
        if (familiaCodigo && !conPersiana) continue
        const ficha = { descripcion: codigo, tipoMetraje, familiaCodigo, metrajeMinimo, metrajeMultiploAncho: multiplo, metrajeMultiploLargo: multiplo }
        await tx.insert(schema.articulos).values({ codigo, ...ficha }).onConflictDoUpdate({ target: schema.articulos.codigo, set: ficha })
        const despiece = { generico: false, dobleAcristalamiento: false, grosorAcristalar: '0', incrementosPrecio, precioEnTabla: false }
        await tx.insert(schema.articulosDespiece).values({ articuloCodigo: codigo, ...despiece })
          .onConflictDoUpdate({ target: schema.articulosDespiece.articuloCodigo, set: despiece })
        await tx.insert(schema.articulosPvp).values({ articuloCodigo: codigo, acabadoCodigo: 'UNI', tarifa: TARIFA, precio })
        if (incrementosPrecio) await tx.insert(schema.articulosIncrementosPrecio)
          .values({ id: 990200 + indice, articuloCodigo: codigo, tipo: 'MET', desde: '2', hasta: '2.99', porcentaje: '8' })
      }
      const [p] = await tx.insert(schema.presupuestos).values({ numero: 990109, serie: 'ZT', fecha: '2099-01-01',
        nombreLibre: 'CLIENTE SINTÉTICO', tarifa: TARIFA }).returning({ id: schema.presupuestos.id })
      await verificar(tx, p!.id)
      throw rollback
    })
  } catch (error) { if (error !== rollback) throw error }
}

async function anyadir(tx: Tx, presupuestoId: string, codigo: string, cantidad: string, anchoMm: string, altoMm: string) {
  const r = await altaLinea(tx as unknown as typeof db, esquemaAltaLinea.parse({ presupuestoId, tipo: 'ARTICULO', codigo, cantidad, anchoMm, altoMm }))
  if (!r.ok) throw new Error(JSON.stringify(r))
  const [linea] = await tx.select().from(schema.lineas).where(eq(schema.lineas.presupuestoId, presupuestoId)).orderBy(desc(schema.lineas.orden)).limit(1)
  return linea!
}

describe('artículos sueltos por metro y m²', () => {
  it.each([
    ['A1, m²', '__QA_PANEL', '1', '800', '2000', '100.80'],
    ['A2, mínimo', '__QA_PANEL', '1', '500', '600', '31.50'],
    ['A3, mínimo por pieza', '__QA_PANEL', '3', '500', '600', '94.50'],
    ['A4, múltiplo', '__QA_VIDRIO', '1', '1010', '1510', '135.74'],
    ['A5, mínimo con múltiplo', '__QA_VIDRIO', '1', '300', '400', '59.76'],
    ['A6, metro', '__QA_TUBO', '1', '', '1550', '9.35'],
    ['A7, redondeo por pieza', '__QA_TUBO', '3', '', '1333', '24.06'],
    ['A8, múltiplo por metro', '__QA_BARROTILLO', '1', '', '1230', '16.23'],
    ['EMP0014 938, recargo por pieza', '__QA_V4204', '2', '1450', '1857', '289.27'],
    ['EMP0014 938, sin recargo', '__QA_V4204', '1', '710', '1910', '66.24'],
  ])('%s', (_n, codigo, cantidad, ancho, alto, total) => caso(async (tx, id) => {
    expect(await anyadir(tx, id, codigo, cantidad, ancho, alto))
      .toMatchObject({ total, valoracionCompleta: true, avisoValoracion: null, pvpManual: false })
  }))

  it.each([
    ['perfil sin alto', '__QA_TUBO', '1550', '', 'sin alto'],
    ['m² sin ancho', '__QA_PANEL', '', '2000', 'sin ancho'],
    ['mínimo por metro', '__QA_ML_MIN', '', '500', 'mínimo por metro'],
    ['persiana sin montaje contrastado', '__QA_PERSIANA', '900', '1300', 'no está disponible'],
  ])('%s queda sin valorar, nunca a 0', (_n, codigo, ancho, alto, motivo) => caso(async (tx, id) => {
    const l = await anyadir(tx, id, codigo, '1', ancho, alto)
    expect(l).toMatchObject({ precioUnitario: null, total: null, valoracionCompleta: false })
    expect(l.avisoValoracion).toContain(motivo)
  }, codigo === '__QA_PERSIANA'))

  it('cambiar la cantidad conserva el importe exacto', () => caso(async (tx, id) => {
    const l = await anyadir(tx, id, '__QA_TUBO', '1', '', '1333')
    expect(l).toMatchObject({ precioUnitario: '8.0199', total: '8.02' })
    // 399 m × 6,03 = 2.405,97; con el precio redondeado a 8,02 darían 2.406,00.
    expect(await actualizarArticulo(tx, { presupuestoId: id, lineaId: l.id, cantidad: '300' })).toMatchObject({ ok: true })
    expect((await tx.select().from(schema.lineas).where(eq(schema.lineas.id, l.id)))[0]!.total).toBe('2405.97')
  }))

  it('una línea ya guardada sin valorar no cambia hasta que se revalora', () => caso(async (tx, id) => {
    const l = await anyadir(tx, id, '__QA_PANEL', '2', '800', '2000')
    await tx.update(schema.lineas).set({ precioUnitario: null, total: null, valoracionCompleta: false }).where(eq(schema.lineas.id, l.id))
    const leer = async () => (await tx.select().from(schema.lineas).where(eq(schema.lineas.id, l.id)))[0]!
    expect(await actualizarArticulo(tx, { presupuestoId: id, lineaId: l.id, cantidad: '2', referencia: 'SALÓN' })).toMatchObject({ ok: true })
    expect((await leer()).total).toBeNull()
    expect(await actualizarArticulo(tx, { presupuestoId: id, lineaId: l.id, cantidad: '2', revalorar: 'si' })).toMatchObject({ ok: true })
    expect((await leer()).total).toBe('201.60')
  }))
})
