'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { crearDb } from '@aluminior/db'
import { presupuestoPropio } from './propiedad-presupuesto.ts'
import { usuarioActual } from './usuario-actual.ts'
import { registrarFallo } from './errores.ts'
import { ErrorOperacionCerramiento } from './cerramientos/error-operativo.ts'
import { asegurarCatalogoDiseno } from './catalogo-diseno/index.ts'
import { leerCatalogoUniones } from '../../../../lib/catalogo-uniones/leer.ts'
import { altaArticuloFaltante } from './articulos-faltantes/index.ts'

export type EstadoAltaArticulo = { ok: true; mensaje: string } | { ok: false; mensaje: string }

const esquema = z.object({
  presupuestoId: z.string().uuid(),
  lineaId: z.string().uuid(),
  codigo: z.string().trim().min(1).max(40),
  descripcion: z.string().trim().min(1).max(300),
  familiaCodigo: z.string().trim().min(1).max(40),
  tipoMetraje: z.enum(['ML', 'M2', 'UD']),
  precio: z.number().positive().lt(1_000_000),
})

/** Server action fina: valida, autoriza, da de alta y revalida. */
export async function anadirArticuloFaltante(entrada: unknown): Promise<EstadoAltaArticulo> {
  const p = esquema.safeParse(entrada)
  if (!p.success) return { ok: false, mensaje: 'Indica nombre, familia y un precio mayor que cero' }
  try {
    if (!await usuarioActual()) return { ok: false, mensaje: 'Sesión no válida' }
    if (!await presupuestoPropio(p.data.presupuestoId)) return { ok: false, mensaje: 'Presupuesto no encontrado' }
    const db = crearDb()
    await asegurarCatalogoDiseno(db)
    const resultado = await altaArticuloFaltante(db, { ...p.data, catalogoUniones: (await leerCatalogoUniones()).uniones })
    revalidatePath(`/dashboard/presupuestos/${p.data.presupuestoId}`)
    revalidatePath('/dashboard/presupuestos')
    revalidatePath('/dashboard/articulos')
    if (!resultado.ok) return { ok: false, mensaje: resultado.mensaje ?? 'No se pudo añadir el elemento' }
    return { ok: true, mensaje: resultado.aviso }
  } catch (error) {
    if (error instanceof ErrorOperacionCerramiento) return { ok: false, mensaje: error.message }
    return { ok: false, mensaje: registrarFallo('anadirArticuloFaltante', error) }
  }
}
