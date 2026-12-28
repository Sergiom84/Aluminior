import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { eq, inArray } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import { schema } from '@aluminior/db'
import { urlDePruebasValidada } from '@aluminior/db/pruebas'
import { guardarRespuesta, tieneRespuesta } from './respuestas.ts'

const sql = postgres(urlDePruebasValidada(process.env.TEST_DATABASE_URL), { max: 1, onnotice: () => {} })
const db = drizzle(sql, { schema })
const NUMEROS = [999921, 999922]
const limpiar = async () => {
  await db.delete(schema.respuestasOperador).where(inArray(schema.respuestasOperador.numero, NUMEROS))
  await db.delete(schema.presupuestos).where(inArray(schema.presupuestos.numero, NUMEROS))
}
const crear = async (numero: number) => (await db.insert(schema.presupuestos)
  .values({ numero, fecha: '2026-12-28', nombreLibre: 'Sintético' })
  .returning({ id: schema.presupuestos.id }))[0]!.id
const filas = (numero: number) => db.select().from(schema.respuestasOperador)
  .where(eq(schema.respuestasOperador.numero, numero))

beforeAll(limpiar)
afterAll(async () => { await limpiar(); await sql.end() })

describe('respuesta del operador', () => {
  it('un Sí queda anotado y no pisa lo que se escribió con un No', async () => {
    const id = await crear(NUMEROS[0]!)
    expect(await tieneRespuesta(db, id)).toBe(false)
    await guardarRespuesta(db, { presupuestoId: id, correcto: false, problema: 'Línea 1', solucion: '440' }, 'qa')
    await guardarRespuesta(db, { presupuestoId: id, correcto: true, problema: '', solucion: '' }, 'qa')
    expect(await tieneRespuesta(db, id)).toBe(true)
    expect(await filas(NUMEROS[0]!)).toMatchObject([
      { correcto: false, problema: 'Línea 1', solucion: '440', creadoPor: 'qa', revision: 0 },
    ])
  })

  it('el texto sobrevive al borrado del presupuesto', async () => {
    const id = await crear(NUMEROS[1]!)
    await guardarRespuesta(db, { presupuestoId: id, correcto: false, problema: 'Vidrio', solucion: '' }, null)
    await db.delete(schema.presupuestos).where(eq(schema.presupuestos.id, id))
    expect(await filas(NUMEROS[1]!)).toMatchObject([{ presupuestoId: null, problema: 'Vidrio', solucion: null }])
  })
})
