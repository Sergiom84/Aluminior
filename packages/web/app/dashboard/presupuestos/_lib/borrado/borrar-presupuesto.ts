/**
 * Caso de uso: eliminar un presupuesto completo.
 *
 * Regla (decisión de la unidad B, 16/11/2026): sólo se elimina un presupuesto
 * en estado PENDIENTE. Es el único estado editable en toda la aplicación
 * (cabecera, líneas, gastos y precios rechazan ACEPTADO, RECHAZADO y ANULADO),
 * así que un documento que ya salió del borrador queda como histórico: si se
 * aceptó, es la base de lo que se fabrica; si se rechazó o anuló, es la
 * traza comercial de esa decisión.
 *
 * Tampoco se elimina con cobros a cuenta (`cobros_a_cuenta`, ON DELETE RESTRICT).
 * `pedidos` y `albaranes` también lo referencian con RESTRICT, pero crearlos ya saca
 * el presupuesto de PENDIENTE. Las tablas hijas caen en cascada desde la base: `lineas` y
 * `presupuestos_gastos`, y desde `lineas` todas sus tablas satélite.
 * `operaciones_presupuesto` no tiene clave ajena a propósito: el recibo de un
 * alta confirmada sobrevive al borrado para que repetir la misma petición no
 * vuelva a crear el documento.
 *
 * `respuestas_operador` queda con SET NULL: el texto del operador no se pierde.
 *
 * El estado se lee con la fila bloqueada (FOR UPDATE) dentro de la misma
 * transacción que borra: nadie puede aceptarlo entre leerlo y borrarlo.
 */

export interface PresupuestoBloqueado {
  /** Propietario (email de la sesión que lo creó). Solo lo borra él. */
  readonly creadoPor: string | null
  readonly numero: number
  readonly revision: number
  readonly serie: string
  readonly estado: string
  /** Con cobros a cuenta apuntados: borrarlo perdería el rastro del dinero. */
  readonly conCobros?: boolean
}

/** Lo que el caso de uso necesita de la persistencia, ya dentro de una transacción. */
export interface RepositorioBorrado {
  bloquear(presupuestoId: string): Promise<PresupuestoBloqueado | null>
  borrar(presupuestoId: string): Promise<boolean>
}

export interface DependenciasBorrado {
  usuarioActual(): Promise<string | null>
  enTransaccion<T>(trabajo: (repositorio: RepositorioBorrado) => Promise<T>): Promise<T>
}

export type MotivoRechazoBorrado = 'ID_INVALIDO' | 'SIN_SESION' | 'NO_ENCONTRADO' | 'ESTADO_NO_BORRABLE' | 'CON_COBROS'

export type ResultadoBorradoPresupuesto =
  | { readonly ok: true; readonly numero: number; readonly revision: number; readonly serie: string }
  | { readonly ok: false; readonly motivo: MotivoRechazoBorrado; readonly mensaje: string }

export const ESTADO_BORRABLE = 'PENDIENTE'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const rechazo = (motivo: MotivoRechazoBorrado, mensaje: string): ResultadoBorradoPresupuesto =>
  ({ ok: false, motivo, mensaje })

export async function borrarPresupuesto(
  dependencias: DependenciasBorrado,
  presupuestoId: string,
): Promise<ResultadoBorradoPresupuesto> {
  if (typeof presupuestoId !== 'string' || !UUID.test(presupuestoId)) {
    return rechazo('ID_INVALIDO', 'Presupuesto no válido')
  }
  const usuario = await dependencias.usuarioActual()
  if (!usuario) return rechazo('SIN_SESION', 'Sesión no válida')

  return dependencias.enTransaccion(async (repositorio) => {
    const presupuesto = await repositorio.bloquear(presupuestoId)
    if (!presupuesto || presupuesto.creadoPor !== usuario) {
      return rechazo('NO_ENCONTRADO', 'El presupuesto no existe o ya se ha eliminado')
    }
    if (presupuesto.estado !== ESTADO_BORRABLE) {
      return rechazo('ESTADO_NO_BORRABLE',
        `Sólo se puede eliminar un presupuesto pendiente; este está ${presupuesto.estado}`)
    }
    if (presupuesto.conCobros) {
      return rechazo('CON_COBROS', 'El presupuesto tiene cobros a cuenta; elimínalos antes')
    }
    if (!await repositorio.borrar(presupuestoId)) {
      return rechazo('NO_ENCONTRADO', 'El presupuesto no existe o ya se ha eliminado')
    }
    const { numero, revision, serie } = presupuesto
    return { ok: true, numero, revision, serie }
  })
}
