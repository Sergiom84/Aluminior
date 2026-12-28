'use server'

import { ErrorOperacionCerramiento } from './cerramientos/error-operativo.ts'
import { revalidatePath } from 'next/cache'
import { crearDb } from '@aluminior/db'
import { presupuestoPropio } from './propiedad-presupuesto.ts'
import { usuarioActual } from './usuario-actual.ts'
import { registrarFallo } from './errores.ts'
import { esquemaLinea } from './lineas/esquema-linea.ts'
import { actualizarCerramiento } from './cerramientos/index.ts'
import { asegurarCatalogoDiseno } from './catalogo-diseno/index.ts'
import { leerCatalogoUniones } from '../../../../lib/catalogo-uniones/leer.ts'

export type EstadoEdicionCerramiento =
  | { ok: true; mensaje: string; incompleta?: boolean }
  | { ok: false; errores: Record<string, string[]>; mensaje?: string }
  | null

/** Server action fina: valida el transporte, llama al caso de uso y revalida. */
export async function editarCerramiento(
  _previo: EstadoEdicionCerramiento,
  datos: FormData,
): Promise<EstadoEdicionCerramiento> {
  const lineaId = String(datos.get('lineaId') ?? '')
  const p = esquemaLinea.safeParse(Object.fromEntries(datos))
  if (!p.success) return { ok: false, errores: p.error.flatten().fieldErrors }
  if (!lineaId || p.data.tipo !== 'CERRAMIENTO') {
    return { ok: false, errores: {}, mensaje: 'La edición sólo admite cerramientos' }
  }

  try {
    if (!await usuarioActual()) return { ok: false, errores: {}, mensaje: 'Sesión no válida' }
    if (!await presupuestoPropio(p.data.presupuestoId)) return { ok: false, errores: {}, mensaje: 'Presupuesto no encontrado' }
    const db = crearDb()
    await asegurarCatalogoDiseno(db)
    const resultado = await actualizarCerramiento(db, {
      presupuestoId: p.data.presupuestoId,
      lineaId,
      configuracionSerializada: p.data.configuracionCerramiento,
      serieCodigo: p.data.serieCodigo,
      vidrioCodigo: p.data.vidrioCodigo,
      acabadoCodigo: p.data.acabadoCodigo,
      acabadoAccesoriosCodigo: p.data.acabadoAccesoriosCodigo,
      varianteAcristalamiento: p.data.varianteAcristalamiento,
      referencia: p.data.referencia,
      cantidad: p.data.cantidad,
      horasFabricacion: p.data.horasFabricacion,
      horasColocacion: p.data.horasColocacion,
      precioHoraColocacion: p.data.precioHoraColocacion,
      precioUnitarioManual: p.data.precioUnitarioManual,
      catalogoUniones: (await leerCatalogoUniones()).uniones,
    })
    if (!resultado.ok) return resultado
    revalidatePath(`/dashboard/presupuestos/${p.data.presupuestoId}`)
    revalidatePath('/dashboard/presupuestos')
    return { ok: true, mensaje: resultado.aviso, incompleta: resultado.incompleta }
  } catch (error) {
    if (error instanceof ErrorOperacionCerramiento) return { ok: false, errores: {}, mensaje: error.message }
    return { ok: false, errores: {}, mensaje: registrarFallo('editarCerramiento', error) }
  }
}
