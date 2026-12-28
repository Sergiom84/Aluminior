'use server'
import { revalidatePath } from 'next/cache'
import { crearDb } from '@aluminior/db'
import { presupuestoPropio } from './propiedad-presupuesto'
import { usuarioActual } from './usuario-actual'
import { registrarFallo } from './errores'
import { actualizarArticulo } from './articulos/edicion/editar'
import { camposEdicion, type EstadoEdicion } from './edicion/estado'

export async function editarArticulo(_previo: EstadoEdicion, datos: FormData): Promise<EstadoEdicion> {
  try {
    if (!await usuarioActual()) return { ok: false, errores: {}, mensaje: 'Sesión no válida' }
    if (!await presupuestoPropio(datos.get('presupuestoId'))) return { ok: false, errores: {}, mensaje: 'Presupuesto no encontrado' }
    const resultado = await actualizarArticulo(crearDb(), camposEdicion(datos))
    if (resultado.ok) {
      revalidatePath(`/dashboard/presupuestos/${datos.get('presupuestoId')}`)
      revalidatePath('/dashboard/presupuestos')
    }
    return resultado
  } catch (error) { return { ok: false, errores: {}, mensaje: registrarFallo('editarArticulo', error) } }
}
