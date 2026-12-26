'use server'

import { revalidatePath } from 'next/cache'
import { crearDb } from '@aluminior/db'
import { crearPedido, type ResultadoEmision } from '../../../../lib/facturacion/index.ts'
import { registrarFallo } from '../../presupuestos/_lib/errores.ts'
import { usuarioActual } from '../../presupuestos/_lib/usuario-actual.ts'

export async function crearPedidoAction(
  presupuestoId: string, datos: { fecha: string; clienteCodigo?: string },
): Promise<ResultadoEmision> {
  try {
    const usuario = await usuarioActual()
    if (!usuario) return { ok: false, mensaje: 'Sesión no válida' }
    const resultado = await crearPedido(crearDb(),
      { presupuestoId, fecha: datos.fecha, clienteCodigo: datos.clienteCodigo }, usuario)
    if (resultado.ok) revalidatePath('/dashboard', 'layout')
    return resultado
  } catch (error) {
    return { ok: false, mensaje: registrarFallo('crearPedidoAction', error) }
  }
}
