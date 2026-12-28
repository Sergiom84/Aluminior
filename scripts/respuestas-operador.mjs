/**
 * Lo que el operador contestó a «¿Ha salido bien?». SOLO LECTURA.
 *
 * Uso: node scripts/respuestas-operador.mjs          (solo los «No»)
 *      node scripts/respuestas-operador.mjs --todas  (también los «Sí»)
 */
import { readFileSync } from 'node:fs'
import postgres from 'postgres'

for (const linea of readFileSync(new URL('../.env', import.meta.url), 'utf8').split('\n')) {
  const m = linea.match(/^\s*([A-Z_]+)=(.*)$/)
  if (m) process.env[m[1]] ??= m[2].trim()
}
if (!process.env.DATABASE_URL) throw new Error('Falta DATABASE_URL')

const todas = process.argv.includes('--todas')
const sql = postgres(process.env.DATABASE_URL, {
  max: 1, connection: { default_transaction_read_only: true },
})
try {
  const filas = await sql`select numero, revision, correcto, problema, solucion, creado_en
    from respuestas_operador where ${todas} or not correcto order by creado_en desc`
  for (const f of filas) {
    console.log(`${f.creado_en.toISOString().slice(0, 16)}  ${f.numero} rev. ${f.revision}  ${f.correcto ? 'Sí' : 'No'}`)
    if (f.problema) console.log(`  Mal:      ${f.problema}`)
    if (f.solucion) console.log(`  Correcto: ${f.solucion}`)
  }
  console.log(`${filas.length} respuesta(s)`)
} finally {
  await sql.end()
}
