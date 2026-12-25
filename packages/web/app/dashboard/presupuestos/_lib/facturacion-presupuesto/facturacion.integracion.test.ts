import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { eq } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import { schema } from '@aluminior/db'
import { urlDePruebasValidada } from '@aluminior/db/pruebas'
import { copiarFacturacion, escribirFacturacion, leerFacturacion } from './facturacion.ts'

const sql = postgres(urlDePruebasValidada(process.env.TEST_DATABASE_URL), { max: 1, onnotice: () => {} })
const db = drizzle(sql, { schema })
const NUMEROS = [999911, 999912]
const limpiar = async () => {
  for (const numero of NUMEROS) await db.delete(schema.presupuestos).where(eq(schema.presupuestos.numero, numero))
}
const crear = async (numero: number) => (await db.insert(schema.presupuestos)
  .values({ numero, fecha: '2026-12-25', nombreLibre: 'Sintético', total: '121.00' })
  .returning({ id: schema.presupuestos.id }))[0]!.id

beforeAll(limpiar)
afterAll(async () => { await limpiar(); await sql.end() })

describe('facturación del presupuesto', () => {
  it('guarda la elección, la cambia, la copia y no toca el total', async () => {
    const id = await crear(NUMEROS[0]!), copia = await crear(NUMEROS[1]!)
    expect(await leerFacturacion(db, id)).toEqual({ disponible: true, conFactura: null })
    await escribirFacturacion(db, id, true)
    await escribirFacturacion(db, id, false)
    await copiarFacturacion(db, id, copia)
    expect((await leerFacturacion(db, id)).conFactura).toBe(false)
    expect((await leerFacturacion(db, copia)).conFactura).toBe(false)
    const [fila] = await db.select().from(schema.presupuestos).where(eq(schema.presupuestos.id, id))
    expect(fila!.total).toBe('121.00')
  })
})
