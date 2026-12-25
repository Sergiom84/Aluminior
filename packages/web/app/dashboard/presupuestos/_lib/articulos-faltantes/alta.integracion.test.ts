import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { eq } from 'drizzle-orm'
import { crearDb, schema } from '@aluminior/db'
import { urlDePruebasValidada } from '@aluminior/db/pruebas'
import { altaArticuloFaltante, type EntradaAltaArticulo } from './alta.ts'

const CODIGO = '__FALTA_JUNTA', FAMILIA = '__FALTA_FAM', NUMERO = 999901

describe('alta de un artículo que falta', () => {
  const db = crearDb(urlDePruebasValidada(process.env.TEST_DATABASE_URL))
  const entrada = { codigo: CODIGO.toLowerCase(), descripcion: ' Junta sintética ', familiaCodigo: FAMILIA,
    tipoMetraje: 'ML', precio: 1.25 } as const
  let ids: Pick<EntradaAltaArticulo, 'presupuestoId' | 'lineaId'>
  const limpiar = async () => {
    await db.delete(schema.presupuestos).where(eq(schema.presupuestos.numero, NUMERO))
    for (const t of [schema.articulosPvp, schema.articulosDespiece]) await db.delete(t).where(eq(t.articuloCodigo, CODIGO))
    await db.delete(schema.articulos).where(eq(schema.articulos.codigo, CODIGO))
    await db.delete(schema.familias).where(eq(schema.familias.codigo, FAMILIA))
  }
  beforeAll(async () => {
    await limpiar()
    await db.insert(schema.familias).values({ codigo: FAMILIA, descripcion: 'Familia sintética' })
    const [p] = await db.insert(schema.presupuestos).values({ numero: NUMERO, fecha: '2026-12-25', tarifa: 1, nombreLibre: 'Sintético' }).returning({ id: schema.presupuestos.id })
    const [l] = await db.insert(schema.lineas).values({ presupuestoId: p!.id, orden: 1, tipo: 'CERRAMIENTO',
      descripcion: 'Línea sintética', cantidad: '1' }).returning({ id: schema.lineas.id })
    ids = { presupuestoId: p!.id, lineaId: l!.id }
  })
  afterAll(async () => { await limpiar(); await db.$client.end({ timeout: 5 }) })

  it('deja ficha, precio de usuario y marca de no ir por tabla, una sola vez', async () => {
    await altaArticuloFaltante(db, { ...ids, ...entrada })
    const [articulo] = await db.select().from(schema.articulos).where(eq(schema.articulos.codigo, CODIGO))
    const [pvp] = await db.select().from(schema.articulosPvp).where(eq(schema.articulosPvp.articuloCodigo, CODIGO))
    const [despiece] = await db.select().from(schema.articulosDespiece).where(eq(schema.articulosDespiece.articuloCodigo, CODIGO))
    expect(articulo).toMatchObject({ descripcion: 'Junta sintética', familiaCodigo: FAMILIA, tipoMetraje: 'ML' })
    expect(pvp).toMatchObject({ acabadoCodigo: 'UNI', tarifa: 1, precio: '1.2500', deUsuario: true })
    expect(despiece).toMatchObject({ precioEnTabla: false })
    expect(await altaArticuloFaltante(db, { ...ids, ...entrada }))
      .toMatchObject({ ok: false, mensaje: `Ya existe un artículo con el código ${CODIGO}` })
  })
})
