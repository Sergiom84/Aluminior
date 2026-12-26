/** Mosquitera y persiana sueltas: mano de obra y comisión sumada, sin dejar datos. */
import { afterAll, describe, expect, it } from 'vitest'
import { eq } from 'drizzle-orm'
import { crearDb, schema } from '@aluminior/db'
import { urlDePruebasValidada } from '@aluminior/db/pruebas'
import { esquemaAltaLinea } from '../lineas/esquema-linea.ts'
import { altaLinea } from '../lineas/alta-linea.ts'
import { actualizarGastos, MENSAJE_COMISION_CON_LINEAS } from '../gastos/editar.ts'
import { gastosDisponibles } from '../gastos/gastos-documento.ts'
import { actualizarArticulo } from './edicion/editar.ts'

const db = crearDb(urlDePruebasValidada(process.env.TEST_DATABASE_URL))
type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0]
const TARIFA = 9105
const rollback = new Error('rollback elemento suelto')
afterAll(() => db.$client.end({ timeout: 5 }))

async function caso(verificar: (tx: Tx, presupuestoId: string) => Promise<void>) {
  try {
    await db.transaction(async tx => {
      await tx.insert(schema.familias).values(['001', '052', '053', '054'].map(codigo => ({ codigo, descripcion: codigo }))).onConflictDoNothing()
      const fichas = [['COM009', 'M2', '052', '1.500'], ['COM001', 'M2', '052', '1.500'], ['PSM001', 'M2', '053', '1.250'], ['MOCOMP', 'UD', '054', '0'], ['VARIOS', 'UD', '001', '0']] as const
      for (const [codigo, tipoMetraje, familiaCodigo, metrajeMinimo] of fichas) {
        const ficha = { descripcion: codigo, tipoMetraje, familiaCodigo, metrajeMinimo, metrajeMultiploAncho: '5', metrajeMultiploLargo: '5' }
        await tx.insert(schema.articulos).values({ codigo, ...ficha }).onConflictDoUpdate({ target: schema.articulos.codigo, set: ficha })
        const despiece = { generico: false, dobleAcristalamiento: false, grosorAcristalar: '0', incrementosPrecio: false, precioEnTabla: false }
        await tx.insert(schema.articulosDespiece).values({ articuloCodigo: codigo, ...despiece })
          .onConflictDoUpdate({ target: schema.articulosDespiece.articuloCodigo, set: despiece })
      }
      await tx.insert(schema.articulosPvp).values([
        { articuloCodigo: 'COM009', acabadoCodigo: 'L', tarifa: TARIFA, precio: '78.91' },
        { articuloCodigo: 'COM001', acabadoCodigo: 'L', tarifa: TARIFA, precio: '74.65' },
        { articuloCodigo: 'PSM001', acabadoCodigo: 'L', tarifa: TARIFA, precio: '56.76' },
        { articuloCodigo: 'MOCOMP', acabadoCodigo: 'UNI', tarifa: TARIFA, precio: '0.5' },
      ])
      const [p] = await tx.insert(schema.presupuestos).values({ numero: 990105, serie: 'ZT', fecha: '2099-01-01',
        nombreLibre: 'CLIENTE SINTÉTICO', tarifa: TARIFA }).returning({ id: schema.presupuestos.id })
      await verificar(tx, p!.id)
      throw rollback
    })
  } catch (error) { if (error !== rollback) throw error }
}

async function anyadir(tx: Tx, presupuestoId: string, campos: Record<string, string>) {
  const d = esquemaAltaLinea.parse({ presupuestoId, tipo: 'ARTICULO', acabadoCodigo: 'L', cantidad: '1', ...campos })
  const r = await altaLinea(tx as unknown as typeof db, d)
  if (!r.ok) throw new Error(JSON.stringify(r))
  const filas = await tx.select().from(schema.lineas).where(eq(schema.lineas.presupuestoId, presupuestoId))
  return filas.at(-1)!
}

describe('elemento suelto', () => {
  it('la persiana motorizada suma 15 minutos de montaje (EMP0016: 261275)', () => caso(async (tx, id) => {
    const l = await anyadir(tx, id, { codigo: 'COM009', anchoMm: '1600', altoMm: '1200', cargoVarios: '100' })
    expect(Number(l.precioUnitario)).toBe(259.01)
    expect(l.valoracionCompleta).toBe(true)
  }))

  it('COM001 lleva el mismo montaje (EMP0015: presupuesto 39)', () => caso(async (tx, id) => {
    const l = await anyadir(tx, id, { codigo: 'COM001', anchoMm: '1160', altoMm: '1490' })
    expect(l).toMatchObject({ total: '141.87', valoracionCompleta: true })
    await anyadir(tx, id, { codigo: 'COM001', anchoMm: '970', altoMm: '1490', cantidad: '2' })
    const filas = await tx.select().from(schema.lineas).where(eq(schema.lineas.presupuestoId, id))
    expect(filas.map(f => f.precioUnitario).sort()).toEqual(['119.4800', '141.8700'])
  }))

  it('la persiana sin precio de montaje queda incompleta, no más barata', () => caso(async (tx, id) => {
    await tx.delete(schema.articulosPvp).where(eq(schema.articulosPvp.articuloCodigo, 'MOCOMP'))
    const l = await anyadir(tx, id, { codigo: 'COM009', anchoMm: '1600', altoMm: '1200' })
    expect(l.precioUnitario).toBeNull()
    expect(l.avisoValoracion).toContain('MOCOMP')
  }))

  it('valora la persiana suelta cuya altura termina en medio milímetro', () => caso(async (tx, id) => {
    const l = await anyadir(tx, id, { codigo: 'COM009', anchoMm: '1049', altoMm: '1729.5' })
    expect(Number(l.precioUnitario)).toBe(152.69)
    expect(l.valoracionCompleta).toBe(true)
    expect(l.altoMm).toBe(1729.5)
  }))

  it('permite revalorar explícitamente la persiana antes incompleta sin duplicar la línea', () => caso(async (tx, id) => {
    const l = await anyadir(tx, id, { codigo: 'COM009', anchoMm: '1049', altoMm: '1729.5' })
    await tx.update(schema.lineas).set({ precioUnitario: null, total: null, valoracionCompleta: false,
      avisoValoracion: 'Metraje no disponible' }).where(eq(schema.lineas.id, l.id))
    const entrada = { presupuestoId: id, lineaId: l.id, cantidad: '1', revalorar: 'si' }
    expect(await actualizarArticulo(tx, entrada)).toMatchObject({ ok: true })
    const filas = await tx.select().from(schema.lineas).where(eq(schema.lineas.presupuestoId, id))
    expect(filas).toHaveLength(1)
    expect(filas[0]).toMatchObject({ id: l.id, precioUnitario: '152.6900', total: '152.69', valoracionCompleta: true })
    expect(await actualizarArticulo(tx, entrada)).toMatchObject({ ok: false })
  }))

  it('permite registrar el precio manual de un artículo ML pendiente, conservando el aviso como ausencia hasta aceptar el importe', () => caso(async (tx, id) => {
    const codigo = '__QA_METRO_MANUAL'
    await tx.insert(schema.articulos).values({ codigo, descripcion: 'Perfil sintético por metro', tipoMetraje: 'ML' })
    const l = await anyadir(tx, id, { codigo, altoMm: '1000', cantidad: '6' })
    expect(l.valoracionCompleta).toBe(false)
    const base = { presupuestoId: id, lineaId: l.id, cantidad: '6' }
    expect(await actualizarArticulo(tx, { ...base, precioUnitarioManual: '228.35' })).toMatchObject({ ok: false })
    expect(await actualizarArticulo(tx, { ...base, revalorar: 'manual', precioUnitarioManual: '228.35' })).toMatchObject({ ok: true })
    const filas = await tx.select().from(schema.lineas).where(eq(schema.lineas.presupuestoId, id))
    expect(filas).toHaveLength(1)
    expect(filas[0]).toMatchObject({ id: l.id, precioUnitario: '228.3500', total: '1370.10', pvpManual: true, valoracionCompleta: true })
  }))

  it('la mosquitera lleva la comisión con su cargo, el precio manual no, y después no se cambia', async ({ skip }) => {
    if (!await gastosDisponibles(db)) skip()
    await caso(async (tx, id) => {
      const gastos = (comisionPorc: string) => actualizarGastos(tx, { presupuestoId: id, comisionPorc, sumarComision: 'on' })
      expect(await gastos('10')).toMatchObject({ ok: true })
      const manual = await anyadir(tx, id, { codigo: 'PSM001', anchoMm: '900', altoMm: '1450', precioUnitarioManual: '80' })
      expect(Number(manual.precioUnitario)).toBe(80)
      expect(await gastos('3')).toMatchObject({ ok: true })
      await tx.delete(schema.lineas).where(eq(schema.lineas.presupuestoId, id))
      const l = await anyadir(tx, id, { codigo: 'PSM001', anchoMm: '900', altoMm: '1450', cargoVarios: '50' })
      // 0,90 × 1,45 = 1,31 m²; (74,36 + 50) + 3 %.
      expect(Number(l.precioUnitario)).toBe(128.09)
      expect(await gastos('5')).toMatchObject({ ok: false, errores: { comisionPorc: [MENSAJE_COMISION_CON_LINEAS] } })
    })
  })
})
