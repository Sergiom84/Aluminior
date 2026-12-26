'use server'

import { revalidatePath } from 'next/cache'
import { crearDb } from '@aluminior/db'
import { crearAlbaran, crearAlbaranDePedido, type ResultadoEmision } from '../../../../lib/facturacion/index.ts'
import { registrarFallo } from '../../presupuestos/_lib/errores.ts'
import { usuarioActual } from '../../presupuestos/_lib/usuario-actual.ts'

export async function crearAlbaranAction(
  presupuestoId: string, datos: { fecha: string },
): Promise<ResultadoEmision> {
  try {
    const usuario = await usuarioActual()
    if (!usuario) return { ok: false, mensaje: 'Sesión no válida' }
    const resultado = await crearAlbaran(crearDb(), { presupuestoId, fecha: datos.fecha }, usuario)
    if (resultado.ok) revalidatePath('/dashboard', 'layout')
    return resultado
  } catch (error) {
    return { ok: false, mensaje: registrarFallo('crearAlbaranAction', error) }
  }
}

export async function crearAlbaranDePedidoAction(
  pedidoId: string, datos: { fecha: string },
): Promise<ResultadoEmision> {
  try {
    const usuario = await usuarioActual()
    if (!usuario) return { ok: false, mensaje: 'Sesión no válida' }
    const resultado = await crearAlbaranDePedido(crearDb(), { pedidoId, fecha: datos.fecha }, usuario)
    if (resultado.ok) revalidatePath('/dashboard', 'layout')
    return resultado
  } catch (error) {
    return { ok: false, mensaje: registrarFallo('crearAlbaranDePedidoAction', error) }
  }
}
