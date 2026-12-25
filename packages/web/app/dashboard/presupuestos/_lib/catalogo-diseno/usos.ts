import { sql } from 'drizzle-orm'
import type { crearDb } from '@aluminior/db'
import type { UsosCatalogo } from '@aluminior/core/estructuras'

type Db = Pick<ReturnType<typeof crearDb>, 'execute'>

/**
 * Veces que cada estructura aparece en los presupuestos guardados: ventanas de
 * los cerramientos, mosquiteras montadas en ellas y líneas de artículo. Es del
 * taller entero y no se guarda en la caché del catálogo: cambia con cada línea.
 */
export async function leerUsosCatalogo(db: Db): Promise<UsosCatalogo> {
  const filas = await db.execute<{ codigo: string; usos: number }>(sql`
    with modulos as (
      select m.valor from lineas_cerramiento c
      cross join lateral jsonb_array_elements(case when jsonb_typeof(c.configuracion->'modulos') = 'array'
        then c.configuracion->'modulos' else '[]'::jsonb end) as m(valor)
    ), codigos as (
      select valor->>'estructuraCodigo' as codigo from modulos
      union all select valor->'mosquitera'->>'estructuraCodigo' from modulos
      union all select articulo_codigo from lineas
    )
    select codigo, count(*)::int as usos from codigos where codigo is not null group by codigo`)
  return Object.fromEntries([...filas].map(fila => [fila.codigo, Number(fila.usos)]))
}
