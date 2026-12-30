'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { crearDb } from '@aluminior/db'
import { presupuestoPropio } from './propiedad-presupuesto.ts'
import { usuarioActual } from './usuario-actual.ts'
import { registrarFallo } from './errores.ts'
import { guardarRespuesta, type Respuesta } from './respuesta-operador/respuestas.ts'
import { avisarRespuesta } from './respuesta-operador/aviso.ts'
import { referenciaPresupuesto } from './identidad-documento.ts'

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
    const documento = await guardarRespuesta(crearDb(), p.data, usuario)
    await avisar(p.data, documento, usuario)
    revalidatePath(`/dashboard/presupuestos/${p.data.presupuestoId}`)
    return { ok: true }
  } catch (error) {
    return { ok: false, mensaje: registrarFallo('responderSalioBien', error) }
  }
}

async function avisar(r: Respuesta, documento: { numero: number; revision: number }, usuario: string) {
  try {
    await avisarRespuesta({
      correcto: r.correcto,
      referencia: referenciaPresupuesto(documento.numero, documento.revision),
      usuario, problema: r.problema, solucion: r.solucion,
      enlace: `${process.env.RENDER_EXTERNAL_URL ?? ''}/dashboard/presupuestos/${r.presupuestoId}`,
    })
  } catch (error) {
    registrarFallo('avisarRespuesta', error)
  }
}
