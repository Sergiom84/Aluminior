'use server'
import { and, eq } from 'drizzle-orm'
import { z } from 'zod'
import { crearDb, schema } from '@aluminior/db'
import type { ReglaMetraje } from '@aluminior/core/precios'
import { leerReglasMetraje } from './articulos/regla-metraje.ts'
import { usuarioActual } from './usuario-actual.ts'
import { filtroPropio } from '../../_lib/propiedad/propiedad.ts'
import { registrarFallo } from './errores.ts'
import { precioSuelto } from './articulos/precio-suelto.ts'
import { ELEMENTOS_SUELTOS_CON_CARGO } from './articulos/elemento-suelto.ts'
import { campoCargos, valorarCargos } from './cargos-adicionales/index.ts'

export type FichaCargo = { ok: true; descripcion: string; tipoMetraje: string; precio: string | null; regla: ReglaMetraje | null } |
  { ok: false; mensaje: string }
export type VistaPrecio = { base: string | null; importeCargos: string | null; comisionPorc: string | null; precio: string | null }

const codigo = z.string().trim().min(1).max(40)
const acabado = z.string().trim().max(20).nullable().transform(v => v || null)
const medida = z.coerce.number().positive().nullable().catch(null)
const esquemaFicha = z.object({ presupuestoId: z.string().uuid(), articuloCodigo: codigo, acabadoCodigo: acabado })
const esquemaVista = z.object({ presupuestoId: z.string().uuid(), codigo, acabadoCodigo: acabado,
  anchoMm: medida, altoMm: medida, cargos: campoCargos })

/** Tarifa del presupuesto, solo si lo creó `usuario`; si no, null (como si no existiera). */
async function tarifaDe(db: ReturnType<typeof crearDb>, presupuestoId: string, usuario: string) {
  const [p] = await db.select({ tarifa: schema.presupuestos.tarifa }).from(schema.presupuestos)
    .where(and(eq(schema.presupuestos.id, presupuestoId), filtroPropio(schema.presupuestos.creadoPor, usuario))).limit(1)
  return p?.tarifa ?? null
}

/** Ficha y precio de tarifa de un cargo mientras se teclea. Solo lectura; al guardar se vuelve a valorar. */
export async function consultarCargo(entrada: unknown): Promise<FichaCargo> {
  const p = esquemaFicha.safeParse(entrada)
  if (!p.success) return { ok: false, mensaje: 'Indica el artículo del cargo' }
  try {
    const usuario = await usuarioActual()
    if (!usuario) return { ok: false, mensaje: 'Sesión no válida' }
    const db = crearDb()
    const tarifa = await tarifaDe(db, p.data.presupuestoId, usuario)
    if (tarifa === null) return { ok: false, mensaje: 'Presupuesto no encontrado' }
    const r = await valorarCargos(db, tarifa, [{ articuloCodigo: p.data.articuloCodigo, acabadoCodigo: p.data.acabadoCodigo,
      cantidad: '1', anchoMm: null, largoMm: null, precio: null, respetarPrecio: false }])
    if (!r.ok) return { ok: false, mensaje: `El artículo ${p.data.articuloCodigo} no existe` }
    const fila = r.filas[0]!
    return { ok: true, descripcion: fila.descripcion ?? '', tipoMetraje: fila.tipoMetraje, precio: fila.precio ?? null,
      regla: (await leerReglasMetraje(db, [fila.articuloCodigo])).get(fila.articuloCodigo) ?? null }
  } catch (error) { return { ok: false, mensaje: registrarFallo('consultarCargo', error) } }
}

/** Precio que tendría la persiana o mosquitera con los cargos en pantalla. Null si aún no se puede calcular. */
export async function consultarPrecioSuelto(entrada: unknown): Promise<VistaPrecio | null> {
  const p = esquemaVista.safeParse(entrada)
  if (!p.success || !ELEMENTOS_SUELTOS_CON_CARGO.includes(p.data.codigo)) return null
  try {
    const usuario = await usuarioActual()
    if (!usuario) return null
    const db = crearDb()
    const tarifa = await tarifaDe(db, p.data.presupuestoId, usuario)
    if (tarifa === null) return null
    const r = await precioSuelto(db, { ...p.data, tarifa, cargos: p.data.cargos ?? [] })
    return r.ok ? { base: r.base, importeCargos: r.importeCargos, comisionPorc: r.comisionPorc ?? null, precio: r.precio } : null
  } catch (error) { registrarFallo('consultarPrecioSuelto', error); return null }
}
