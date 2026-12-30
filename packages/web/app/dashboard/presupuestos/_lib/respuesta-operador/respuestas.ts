import { eq } from 'drizzle-orm'
import { schema, type crearDb } from '@aluminior/db'

type Db = ReturnType<typeof crearDb>

export interface Respuesta {
  presupuestoId: string
  correcto: boolean
  problema: string
  solucion: string
}

export async function tieneRespuesta(db: Db, presupuestoId: string): Promise<boolean> {
  const filas = await db.select({ id: schema.respuestasOperador.id }).from(schema.respuestasOperador)
    .where(eq(schema.respuestasOperador.presupuestoId, presupuestoId)).limit(1)
  return filas.length > 0
}

/** Un «No» sustituye lo anterior; un «Sí» tardío no borra lo que ya se escribió. */
export async function guardarRespuesta(db: Db, respuesta: Respuesta, usuario: string | null): Promise<{ numero: number; revision: number }> {
  const [documento] = await db.select({
    numero: schema.presupuestos.numero, revision: schema.presupuestos.revision,
  }).from(schema.presupuestos).where(eq(schema.presupuestos.id, respuesta.presupuestoId)).limit(1)
  if (!documento) throw new Error('El presupuesto ya no existe')

  const contenido = {
    correcto: respuesta.correcto,
    problema: respuesta.correcto ? null : respuesta.problema,
    solucion: respuesta.correcto ? null : respuesta.solucion || null,
    creadoPor: usuario,
  }
  const alta = db.insert(schema.respuestasOperador)
    .values({ presupuestoId: respuesta.presupuestoId, ...documento, ...contenido })
  const destino = schema.respuestasOperador.presupuestoId
  await (respuesta.correcto
    ? alta.onConflictDoNothing({ target: destino })
    : alta.onConflictDoUpdate({ target: destino, set: { ...contenido, creadoEn: new Date() } }))
  return documento
}
