'use server'

import { revalidatePath } from 'next/cache'
import { crearDb } from '@aluminior/db'
import { apuntarCobro, eliminarCobro, type DocumentoCobro, type ResultadoCobro } from '../../../../lib/facturacion/index.ts'
import { registrarFallo } from '../../presupuestos/_lib/errores.ts'
import { usuarioActual } from '../../presupuestos/_lib/usuario-actual.ts'

async function ejecutar(nombre: string, trabajo: (usuario: string) => Promise<ResultadoCobro>): Promise<ResultadoCobro> {
  try {
    const usuario = await usuarioActual()
    if (!usuario) return { ok: false, mensaje: 'Sesión no válida' }
    const resultado = await trabajo(usuario)
    if (resultado.ok) revalidatePath('/dashboard', 'layout')
    return resultado
  } catch (error) {
    return { ok: false, mensaje: registrarFallo(nombre, error) }
  }
}

export async function apuntarCobroAction(
  documento: DocumentoCobro, datos: { fecha: string; importe: string },
): Promise<ResultadoCobro> {
  return ejecutar('apuntarCobroAction', usuario =>
    apuntarCobro(crearDb(), { documento, fecha: datos.fecha, importe: datos.importe }, usuario))
}

export async function eliminarCobroAction(documento: DocumentoCobro, cobroId: string): Promise<ResultadoCobro> {
  return ejecutar('eliminarCobroAction', usuario => eliminarCobro(crearDb(), { documento, cobroId }, usuario))
}
