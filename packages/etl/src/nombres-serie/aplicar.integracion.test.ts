import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import postgres from 'postgres'
import { drizzle } from 'drizzle-orm/postgres-js'
import { migrate } from 'drizzle-orm/postgres-js/migrator'
import { randomUUID } from 'node:crypto'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { urlDePruebasValidada } from '@aluminior/db/pruebas'
import { cargarNombresSerie } from './aplicar.ts'

const base = urlDePruebasValidada(process.env.TEST_DATABASE_URL)
const nombre = `aluminior_nombres_serie_${randomUUID().replaceAll('-', '')}_test`
const admin = postgres(base, { max: 1, onnotice: () => {} })
let sql: ReturnType<typeof postgres>
const origen = mkdtempSync(join(tmpdir(), 'aluminior-nombres-serie-'))
const nombres = async () => Object.fromEntries((await sql`SELECT codigo, descripcion_ventas FROM conjuntos`)
  .map(f => [f.codigo, f.descripcion_ventas]))

beforeAll(async () => {
  await admin.unsafe(`CREATE DATABASE ${nombre}`)
  sql = postgres(urlDePruebasValidada(base.replace(/\/[^/]+$/, `/${nombre}`)), { max: 1, onnotice: () => {} })
  await sql`CREATE SCHEMA auth`
  await sql`CREATE TABLE auth.users (id uuid PRIMARY KEY)`
  await migrate(drizzle(sql), { migrationsFolder: fileURLToPath(new URL('../../../db/migrations', import.meta.url)) })
  await sql`INSERT INTO series(codigo) VALUES ('QA-S'), ('QA-MUDA')`
  await sql`INSERT INTO conjuntos(codigo) VALUES ('QA-S'), ('QA-MUDA'), ('QA-AUX')`
  writeFileSync(join(origen, 'Conjuntos.csv'),
    'Codigo,DescripcionVentas\nQA-S,SERIE SINTETICA\nQA-MUDA,\nQA-AUX,HERRAJE AUXILIAR\n')
}, 60000)

afterAll(async () => {
  await sql?.end({ timeout: 5 })
  await admin.unsafe(`DROP DATABASE IF EXISTS ${nombre} WITH (FORCE)`)
  await admin.end({ timeout: 5 })
  rmSync(origen, { recursive: true, force: true })
})

describe('carga del nombre de las series', () => {
  it('simula por defecto', async () => {
    const informe = await cargarNombresSerie(sql, origen)

    expect(informe).toEqual({ aplicado: false, series: 2, actualizadas: 1, sinNombre: ['QA-MUDA'] })
    expect((await nombres())['QA-S']).toBeNull()
  })

  it('escribe solo en los conjuntos que son series, y repetir no cambia nada', async () => {
    await cargarNombresSerie(sql, origen, true)

    expect(await nombres()).toEqual({ 'QA-S': 'SERIE SINTETICA', 'QA-MUDA': null, 'QA-AUX': null })
    expect(await cargarNombresSerie(sql, origen, true)).toMatchObject({ actualizadas: 0 })
  })
})
