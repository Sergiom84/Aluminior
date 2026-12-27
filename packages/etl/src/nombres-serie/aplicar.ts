import type { Sql } from 'postgres'
import { leerLotes, rutaTabla, txt } from '../csv.ts'
import { jsonbSerializado } from '../importacion/jsonb.ts'

class Simulacion extends Error {}
export interface InformeNombresSerie {
  aplicado: boolean; series: number; actualizadas: number; sinNombre: string[]
}

async function leerNombres(origen: string) {
  const ruta = rutaTabla(origen, 'Conjuntos')
  if (!ruta) throw new Error('No está Conjuntos.csv en el origen; no se escribe')
  const nombres: { codigo: string; nombre: string }[] = []
  for await (const lote of leerLotes(ruta, 500)) {
    for (const fila of lote) {
      const codigo = txt(fila.Codigo)
      const nombre = txt(fila.DescripcionVentas)
      if (codigo && nombre) nombres.push({ codigo, nombre })
    }
  }
  if (!nombres.length) throw new Error('El origen no trae ningún DescripcionVentas; no se escribe')
  return nombres
}

/** Rellena el nombre de las series ya cargadas, sin reimportar el catálogo. */
export async function cargarNombresSerie(sql: Sql, origen: string, aplicar = false): Promise<InformeNombresSerie> {
  const nombres = JSON.stringify(await leerNombres(origen))
  let informe: InformeNombresSerie | null = null
  try {
    await sql.begin(async t => {
      const tx = t as unknown as Sql
      const [columna] = await tx`SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = 'conjuntos' AND column_name = 'descripcion_ventas'`
      if (!columna) throw new Error('Falta la migración 0046; no se escribe')
      const cambiadas = await tx`UPDATE conjuntos c SET descripcion_ventas = d.nombre
        FROM jsonb_to_recordset(${jsonbSerializado(tx, nombres)}) AS d(codigo text, nombre text), series s
        WHERE c.codigo = d.codigo AND s.codigo = c.codigo AND c.descripcion_ventas IS DISTINCT FROM d.nombre`
      const sinNombre = await tx`SELECT s.codigo FROM series s LEFT JOIN conjuntos c ON c.codigo = s.codigo
        WHERE c.descripcion_ventas IS NULL ORDER BY s.codigo`
      const [total] = await tx`SELECT count(*)::int AS filas FROM series`
      informe = { aplicado: aplicar, series: total!.filas, actualizadas: cambiadas.count,
        sinNombre: sinNombre.map(f => f.codigo as string) }
      if (!aplicar) throw new Simulacion()
    })
  } catch (error) { if (!(error instanceof Simulacion)) throw error }
  return informe!
}
