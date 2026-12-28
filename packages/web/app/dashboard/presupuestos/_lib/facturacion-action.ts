'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { crearDb } from '@aluminior/db'
import { presupuestoPropio } from './propiedad-presupuesto.ts'
import { usuarioActual } from './usuario-actual.ts'
import { registrarFallo } from './errores.ts'
import { escribirFacturacion } from './facturacion-presupuesto/index.ts'

export type EstadoFacturacion = { ok: true } | { ok: false; mensaje: string }

const esquema = z.object({ presupuestoId: z.string().uuid(), conFactura: z.boolean() })

export async function indicarFacturacion(entrada: unknown): Promise<EstadoFacturacion> {
  const p = esquema.safeParse(entrada)
  if (!p.success) return { ok: false, mensaje: 'Elige con factura o sin factura' }
  try {
    if (!await usuarioActual()) return { ok: false, mensaje: 'Sesión no válida' }
    if (!await presupuestoPropio(p.data.presupuestoId)) return { ok: false, mensaje: 'Presupuesto no encontrado' }
    await escribirFacturacion(crearDb(), p.data.presupuestoId, p.data.conFactura)
    revalidatePath(`/dashboard/presupuestos/${p.data.presupuestoId}`)
    return { ok: true }
  } catch (error) {
    return { ok: false, mensaje: registrarFallo('indicarFacturacion', error) }
  }
}
