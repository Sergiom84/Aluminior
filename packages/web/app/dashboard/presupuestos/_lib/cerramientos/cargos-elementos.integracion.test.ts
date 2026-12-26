/** `Cargos Adic.` en ventanas y conjuntos: alta, edición, copia, revaloración y precio pendiente. No deja datos. */
import { afterAll, describe, expect, it } from 'vitest'
import { and, asc, eq } from 'drizzle-orm'
import { crearDb, schema } from '@aluminior/db'
import { urlDePruebasValidada } from '@aluminior/db/pruebas'
import { asignarCargosModulo, type CargoModulo, type ConfiguracionCerramiento } from '@aluminior/core/estructuras'
import { esquemaLinea } from '../lineas/esquema-linea.ts'
import { copiarPresupuesto } from '../copia/copiar-presupuesto.ts'
import { OPCIONES_COPIA_IDENTICA } from '../copia/plan-copia.ts'
import { MAPA_VACIO } from '../copia/mapa-sustitucion.ts'
import { aplicarPreciosLinea, leerPendientesPrecio } from '../precios-manuales/index.ts'
import { altaCerramientoValorado } from './alta-valorada.ts'
import { actualizarCerramiento } from './editar-cerramiento.ts'
import { revalorarLinea } from './revalorar-linea.ts'
import { leerResultadoCerramiento } from './resultado-persistido.ts'
import { J04, configuracionJ04, sembrarCatalogoJ04 } from './catalogo-j04.fixture.ts'

const db = crearDb(urlDePruebasValidada(process.env.TEST_DATABASE_URL))
type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0]
const rollback = new Error('rollback cargos de elementos')
afterAll(() => db.$client.end({ timeout: 5 }))

async function caso(fn: (tx: Tx, id: string) => Promise<void>) {
  try { await db.transaction(async tx => {
    await sembrarCatalogoJ04(tx)
    await tx.insert(schema.articulos).values([
      { codigo: 'T10ML', descripcion: 'GUIA SINTETICA', tipoMetraje: 'ML' }, { codigo: 'T10UD', descripcion: 'VARIOS SINTETICO', tipoMetraje: 'UD' },
      { codigo: 'T10SP', descripcion: 'SIN PRECIO', tipoMetraje: 'ML' }])
    await tx.insert(schema.articulosDespiece).values(['T10ML', 'T10UD', 'T10SP'].map(articuloCodigo => ({ articuloCodigo,
      generico: false, dobleAcristalamiento: false, grosorAcristalar: '0', incrementosPrecio: false, precioEnTabla: false })))
    await tx.insert(schema.articulosPvp).values([{ articuloCodigo: 'T10ML', acabadoCodigo: 'UNI', tarifa: 9, precio: '11.17' },
      { articuloCodigo: 'T10UD', acabadoCodigo: 'UNI', tarifa: 9, precio: '0.85' }])
    const [p] = await tx.insert(schema.presupuestos).values({ numero: 989510, serie: 'T10', revision: 0,
      fecha: '2099-01-01', nombreLibre: 'QA T10 reversible', tarifa: 9 }).returning()
    await fn(tx, p!.id)
    throw rollback
  }) } catch (error) { if (error !== rollback) throw error }
}

const cargo = (articuloCodigo: string, cambios: Partial<CargoModulo> = {}): CargoModulo => ({ articuloCodigo, descripcion: '',
  tipoMetraje: '', acabadoCodigo: '', cantidad: '1', anchoMm: '', largoMm: '', precio: '', respetarPrecio: false, ...cambios })
const GUIA = cargo('T10ML', { cantidad: '2', largoMm: '1550' })
const VARIOS = cargo('T10UD', { precio: '50', respetarPrecio: true })
const base = configuracionJ04()
/** Cargos por posición del elemento. */
const con = (...porElemento: CargoModulo[][]): ConfiguracionCerramiento =>
  porElemento.reduce((c, cargos, i) => asignarCargosModulo(c, c.modulos[i]!.id, cargos), base as ConfiguracionCerramiento)
const entrada = (presupuestoId: string, configuracion: ConfiguracionCerramiento, cantidad = 1) => esquemaLinea.parse({
  presupuestoId, tipo: 'CERRAMIENTO', codigo: 'GRUPO', cantidad, configuracionCerramiento: JSON.stringify(configuracion),
  serieCodigo: J04.serie, acabadoCodigo: J04.acabado, vidrioCodigo: J04.vidrio, varianteAcristalamiento: '1',
  horasFabricacion: '0', horasColocacion: '0', referencia: 'T10' })
async function ultima(tx: Tx, presupuestoId: string) {
  const linea = (await tx.select().from(schema.lineas).where(eq(schema.lineas.presupuestoId, presupuestoId)).orderBy(asc(schema.lineas.orden))).at(-1)!
  const [c] = await tx.select().from(schema.lineasCerramiento).where(eq(schema.lineasCerramiento.lineaId, linea.id))
  return { linea, configuracion: c!.configuracion as unknown as ConfiguracionCerramiento }
}
async function anyadir(tx: Tx, id: string, configuracion: ConfiguracionCerramiento, cantidad = 1) {
  const r = await altaCerramientoValorado(tx, entrada(id, configuracion, cantidad))
  if (!r.ok) throw new Error(JSON.stringify(r))
  return ultima(tx, id)
}
const editar = (tx: Tx, id: string, lineaId: string, configuracion: ConfiguracionCerramiento, extra = {}) => {
  const e = entrada(id, configuracion)
  return actualizarCerramiento(tx, { ...e, lineaId, configuracionSerializada: e.configuracionCerramiento, ...extra })
}
const euros = (v: string | null) => v === null ? null : Number(v)
const mas = (v: string | null, cargos: number) => Math.round((Number(v) + cargos) * 100) / 100

describe('cargos adicionales de los elementos', () => {
  it('suma los de cada elemento al precio por unidad y los multiplica por la cantidad', () => caso(async (tx, id) => {
    const sin = await anyadir(tx, id, base)
    expect(sin.linea.valoracionCompleta).toBe(true)
    const uno = await anyadir(tx, id, con([GUIA]))
    expect(euros(uno.linea.precioUnitario)).toBe(mas(sin.linea.precioUnitario, 34.63))
    const dos = await anyadir(tx, id, con([GUIA], [VARIOS]), 2)
    expect(euros(dos.linea.precioUnitario)).toBe(mas(sin.linea.precioUnitario, 84.63))
    expect(euros(dos.linea.total)).toBe(Math.round(mas(sin.linea.precioUnitario, 84.63) * 200) / 100)
  }))

  it('graba cada cargo en el despiece de su elemento, sin coste y sin tocar descripción ni precio', () => caso(async (tx, id) => {
    const despiece = (lineaId: string) => tx.select().from(schema.lineasDespiece).where(eq(schema.lineasDespiece.lineaId, lineaId))
      .orderBy(asc(schema.lineasDespiece.origenId), asc(schema.lineasDespiece.origenOrdinal))
    const sin = await anyadir(tx, id, base)
    const con2 = await anyadir(tx, id, con([GUIA], [VARIOS]))
    const filas = await despiece(con2.linea.id)
    const cargos = filas.filter(f => f.funcion === 'CARGO')
    expect(cargos.map(f => [f.origenId, f.articuloCodigo, f.cantidad, f.largoCorteMm, f.anchoCorteMm, f.costeTotal])).toEqual([
      [base.modulos[0]!.id, 'T10ML', '2.000', '1550.00', null, null], [base.modulos[1]!.id, 'T10UD', '1.000', null, null, null]])
    for (const fila of cargos) expect(fila.origenOrdinal).toBe(Math.max(...filas
      .filter(f => f.origenId === fila.origenId && f.funcion !== 'CARGO').map(f => f.origenOrdinal!)) + 1)
    expect(filas).toHaveLength((await despiece(sin.linea.id)).length + 2)
    expect(con2.linea.descripcion).toBe(sin.linea.descripcion)
    expect(euros(con2.linea.precioUnitario)).toBe(mas(sin.linea.precioUnitario, 84.63))
    await editar(tx, id, con2.linea.id, con2.configuracion, { precioUnitarioManual: '300.00' })
    expect((await despiece(con2.linea.id)).filter(f => f.funcion === 'CARGO')).toHaveLength(2)
    expect(euros((await ultima(tx, id)).linea.precioUnitario)).toBe(300)
  }))

  it('guarda ficha y precio de la tarifa, no los que mande el navegador, y descarta filas vacías', () => caso(async (tx, id) => {
    const l = await anyadir(tx, id, con([{ ...GUIA, precio: '1', tipoMetraje: 'UD', descripcion: 'OTRA' }, cargo('')]))
    expect(l.configuracion.modulos[0]!.cargos).toEqual([{ ...GUIA, descripcion: 'GUIA SINTETICA', tipoMetraje: 'ML', precio: '11.17',
      regla: { minimo: 0, multiploAnchoCm: 0, multiploLargoCm: 0, incrementos: [] } }])
  }))

  it('volver a guardar lo leído no cambia el importe; quitar los cargos lo devuelve al de la ventana', () => caso(async (tx, id) => {
    const sin = await anyadir(tx, id, base)
    const l = await anyadir(tx, id, con([GUIA], [VARIOS]))
    expect(await editar(tx, id, l.linea.id, l.configuracion)).toMatchObject({ ok: true })
    expect((await ultima(tx, id)).linea.total).toBe(l.linea.total)
    await revalorarLinea(tx, { presupuestoId: id, lineaId: l.linea.id })
    expect((await ultima(tx, id)).linea.total).toBe(l.linea.total)
    await editar(tx, id, l.linea.id, con([], []))
    expect((await ultima(tx, id)).linea.total).toBe(sin.linea.total)
  }))

  it('la copia conserva cargos e importe', () => caso(async (tx, id) => {
    const l = await anyadir(tx, id, con([GUIA]))
    const copia = await copiarPresupuesto(tx, { presupuestoId: id, destino: { estrategia: 'MISMO_NUMERO_NUEVA_REVISION' },
      opciones: { ...OPCIONES_COPIA_IDENTICA, mapa: MAPA_VACIO } })
    if (!copia.ok) throw new Error(JSON.stringify(copia))
    const c = await ultima(tx, copia.presupuestoId)
    expect(c.linea.id).not.toBe(l.linea.id)
    expect(c.linea.total).toBe(l.linea.total)
    expect(c.configuracion.modulos[0]!.cargos).toEqual(l.configuracion.modulos[0]!.cargos)
  }))

  it('un cargo sin precio o sin largo deja la línea sin valorar y nombra su elemento', () => caso(async (tx, id) => {
    const falta = await anyadir(tx, id, con([GUIA], [cargo('T10SP', { largoMm: '1000' })]))
    expect(falta.linea).toMatchObject({ precioUnitario: null, total: null, valoracionCompleta: false })
    expect(falta.linea.avisoValoracion).toContain(`MODULO ${base.modulos[1]!.id}: Importe incompleto: cargo T10SP: sin precio`)
    const largo = await anyadir(tx, id, con([cargo('T10ML')]))
    expect(largo.linea.total).toBeNull()
    expect(largo.linea.avisoValoracion).toContain('largo no indicado')
  }))

  it('rechaza un artículo inexistente y un número fuera de rango sin escribir nada', () => caso(async (tx, id) => {
    await expect(altaCerramientoValorado(tx, entrada(id, con([cargo('NOEXISTE')])))).rejects.toThrow('el artículo NOEXISTE no existe')
    expect(await altaCerramientoValorado(tx, entrada(id, con([], [{ ...GUIA, cantidad: '-1' }])))).toMatchObject({ ok: false,
      errores: { configuracionCerramiento: [expect.stringMatching(/^Cargos Adic\. Elemento 1 · .+\. Cargo 1\. Cdad\./)] } })
    expect(await tx.select().from(schema.lineas).where(eq(schema.lineas.presupuestoId, id))).toHaveLength(0)
  }))

  it('un PVP manual es final: conserva los cargos y no los suma', () => caso(async (tx, id) => {
    const l = await anyadir(tx, id, con([GUIA]))
    await editar(tx, id, l.linea.id, l.configuracion, { precioUnitarioManual: '300.00' })
    const manual = await ultima(tx, id)
    expect(euros(manual.linea.total)).toBe(300)
    expect(manual.configuracion.modulos[0]!.cargos).toHaveLength(1)
  }))

  for (const destino of ['OBRA', 'TARIFA'] as const) it(`el aviso de precio pendiente pone precio al cargo: ${destino}`, () => caso(async (tx, id) => {
    const sin = await anyadir(tx, id, base)
    const { linea } = await anyadir(tx, id, con([cargo('T10SP', { cantidad: '2', largoMm: '1500' })]), 2)
    const pendientes = async () => leerPendientesPrecio(tx, [(await ultima(tx, id)).linea],
      new Map([[linea.id, await leerResultadoCerramiento(tx, linea.id)]]))
    expect((await pendientes())[0]!.piezas).toEqual([expect.objectContaining({ articulo: 'T10SP', acabado: 'UNI',
      unidadCatalogo: 'ML', medida: { metrajes: [3], cantidad: 2 } })])
    expect(await aplicarPreciosLinea(tx, { presupuestoId: id, lineaId: linea.id, destino,
      precios: [{ articulo: 'T10SP', acabado: 'UNI', unidad: 'ML', precio: 10 }] })).toMatchObject({ ok: true })
    const l = await ultima(tx, id)
    expect(euros(l.linea.precioUnitario)).toBe(mas(sin.linea.precioUnitario, 30))
    expect(l.configuracion.modulos[0]!.cargos![0]).toMatchObject({ precio: '10', respetarPrecio: destino === 'OBRA' })
    expect(await pendientes()).toEqual([])
    expect(await tx.select().from(schema.articulosPvp).where(and(eq(schema.articulosPvp.articuloCodigo, 'T10SP'),
      eq(schema.articulosPvp.tarifa, 9)))).toHaveLength(destino === 'TARIFA' ? 1 : 0)
  }))
})
