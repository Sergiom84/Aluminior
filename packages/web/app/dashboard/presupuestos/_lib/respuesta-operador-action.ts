'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { crearDb } from '@aluminior/db'
import { presupuestoPropio } from './propiedad-presupuesto.ts'
import { usuarioActual } from './usuario-actual.ts'
import { registrarFallo } from './errores.ts'
import { guardarRespuesta } from './respuesta-operador/respuestas.ts'

export type EstadoRespuesta = { ok: true } | { ok: false; mensaje: string }

const esquema = z.object({
  presupuestoId: z.string().uuid(),
  correcto: z.boolean(),
  problema: z.string().trim().max(4000),
  solucion: z.string().trim().max(4000),
}).refine(r => r.correcto || r.problema.length > 0)

export async function responderSalioBien(entrada: unknown): Promise<EstadoRespuesta> {
  const p = esquema.safeParse(entrada)
  if (!p.success) return { ok: false, mensaje: 'Escribe qué ha salido mal' }
  try {
    const usuario = await usuarioActual()
    if (!usuario) return { ok: false, mensaje: 'Sesión no válida' }
    if (!await presupuestoPropio(p.data.presupuestoId)) return { ok: false, mensaje: 'Presupuesto no encontrado' }
    await guardarRespuesta(crearDb(), p.data, usuario)
    revalidatePath(`/dashboard/presupuestos/${p.data.presupuestoId}`)
    return { ok: true }
  } catch (error) {
    return { ok: false, mensaje: registrarFallo('responderSalioBien', error) }
  }
}
