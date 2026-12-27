'use server'

import { revalidatePath } from 'next/cache'
import { crearDb } from '@aluminior/db'
import { emitirFactura, facturarAnticipo, type ResultadoEmision } from '../../../../lib/facturacion/index.ts'
import { registrarFallo } from '../../presupuestos/_lib/errores.ts'
import { usuarioActual } from '../../presupuestos/_lib/usuario-actual.ts'

export async function emitirFacturaAction(
  albaranId: string, datos: { fecha: string; clienteCodigo?: string },
): Promise<ResultadoEmision> {
  try {
    const usuario = await usuarioActual()
    if (!usuario) return { ok: false, mensaje: 'Sesión no válida' }
    const resultado = await emitirFactura(crearDb(),
      { albaranId, fecha: datos.fecha, clienteCodigo: datos.clienteCodigo }, usuario)
    if (resultado.ok) revalidatePath('/dashboard', 'layout')
    return resultado
  } catch (error) {
    return { ok: false, mensaje: registrarFallo('emitirFacturaAction', error) }
  }
}

export async function facturarAnticipoAction(
  cobroId: string, datos: { fecha: string; clienteCodigo?: string },
): Promise<ResultadoEmision> {
  try {
    const usuario = await usuarioActual()
    if (!usuario) return { ok: false, mensaje: 'Sesión no válida' }
    const resultado = await facturarAnticipo(crearDb(),
      { cobroId, fecha: datos.fecha, clienteCodigo: datos.clienteCodigo }, usuario)
    if (resultado.ok) revalidatePath('/dashboard', 'layout')
    return resultado
  } catch (error) {
    return { ok: false, mensaje: registrarFallo('facturarAnticipoAction', error) }
  }
}
