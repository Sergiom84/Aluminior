/** `Cargos Adic.` de persianas y mosquiteras sueltas con importes de Productor (EMP0016). No deja datos. */
import { afterAll, describe, expect, it } from 'vitest'
import { asc, eq } from 'drizzle-orm'
import { crearDb, schema } from '@aluminior/db'
import { urlDePruebasValidada } from '@aluminior/db/pruebas'
import { esquemaAltaLinea } from '../lineas/esquema-linea.ts'
import { altaLinea } from '../lineas/alta-linea.ts'
import { actualizarArticulo } from '../articulos/edicion/editar.ts'
import { cargosEnPantalla } from './index.ts'
import { calcularFila } from '../../[id]/_components/cargos-adicionales/filas-cargos.ts'
import { copiarPresupuesto } from '../copia/copiar-presupuesto.ts'
import { MAPA_VACIO } from '../copia/mapa-sustitucion.ts'
import { OPCIONES_COPIA_IDENTICA } from '../copia/plan-copia.ts'

const db = crearDb(urlDePruebasValidada(process.env.TEST_DATABASE_URL))
type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0]
const TARIFA = 9106
const rollback = new Error('rollback cargos')
afterAll(() => db.$client.end({ timeout: 5 }))

async function caso(verificar: (tx: Tx, presupuestoId: string) => Promise<void>) {
  try {
    await db.transaction(async tx => {
      await tx.insert(schema.familias).values(['001', '050', '052', '053', '054'].map(codigo => ({ codigo, descripcion: codigo }))).onConflictDoNothing()
      const fichas = [['COM005', 'M2', '052', '1.500', '5'], ['PSM001', 'M2', '053', '1.250', '0'], ['MOCOMP', 'UD', '054', '0', '0'],
        ['VARIOS', 'UD', '001', '0', '0'], ['GM653', 'ML', '001', '0', '0'], ['GM40X40', 'ML', '001', '0', '0'],
        ['PAN16', 'M2', '050', '0.500', '0'], ['V420AGS4', 'M2', '050', '0.700', '6'], ['BI', 'ML', '001', '0', '5']] as const
      for (const [codigo, tipoMetraje, familiaCodigo, metrajeMinimo, multiplo] of fichas) {
        const ficha = { descripcion: codigo, tipoMetraje, familiaCodigo, metrajeMinimo, metrajeMultiploAncho: multiplo, metrajeMultiploLargo: multiplo }
        await tx.insert(schema.articulos).values({ codigo, ...ficha }).onConflictDoUpdate({ target: schema.articulos.codigo, set: ficha })
        const despiece = { generico: false, dobleAcristalamiento: false, grosorAcristalar: '0', incrementosPrecio: codigo === 'V420AGS4', precioEnTabla: false }
        await tx.insert(schema.articulosDespiece).values({ articuloCodigo: codigo, ...despiece })
          .onConflictDoUpdate({ target: schema.articulosDespiece.articuloCodigo, set: despiece })
      }
      await tx.insert(schema.articulosIncrementosPrecio).values({ id: 990106, articuloCodigo: 'V420AGS4', tipo: 'MET', desde: '2', hasta: '2.99', porcentaje: '8' })
      await tx.insert(schema.articulosPvp).values(([['COM005', 'UNI', '78.91'], ['PSM001', 'VS', '75.36'], ['MOCOMP', 'UNI', '0.5'],
        ['VARIOS', 'UNI', '0.85'], ['GM653', 'VS', '13.49'], ['GM653', 'L', '11.17'], ['GM40X40', 'VS', '7.34'], ['PAN16', 'UNI', '63'],
        ['V420AGS4', 'UNI', '85.37'], ['BI', 'UNI', '12.98']] as const).map(([articuloCodigo, acabadoCodigo, precio]) => ({ articuloCodigo, acabadoCodigo, precio, tarifa: TARIFA })))
      const [p] = await tx.insert(schema.presupuestos).values({ numero: 990106, serie: 'ZT', fecha: '2099-01-01',
        nombreLibre: 'CLIENTE SINTÉTICO', tarifa: TARIFA }).returning({ id: schema.presupuestos.id })
      await verificar(tx, p!.id)
      throw rollback
    })
  } catch (error) { if (error !== rollback) throw error }
}

const cargo = (articuloCodigo: string, campos: Record<string, unknown> = {}) => ({ articuloCodigo, acabadoCodigo: '',
  cantidad: '1', anchoMm: '', largoMm: '', precio: '', respetarPrecio: false, ...campos })
const varios = (precio: string) => cargo('VARIOS', { precio, respetarPrecio: true })
const GUIA = cargo('GM653', { acabadoCodigo: 'VS', cantidad: '2', largoMm: '1550' })
const PERSIANA = { codigo: 'COM005', acabadoCodigo: 'UNI', anchoMm: '1760', altoMm: '1825' }

const intentar = (tx: Tx, presupuestoId: string, campos: Record<string, string>, cargos: unknown[]) =>
  altaLinea(tx as unknown as typeof db, esquemaAltaLinea.parse({ presupuestoId, tipo: 'ARTICULO', cantidad: '1', ...campos,
    ...(cargos.length ? { cargosAdicionales: JSON.stringify(cargos) } : {}) }))
const lineasDe = (tx: Tx, id: string) => tx.select().from(schema.lineas).where(eq(schema.lineas.presupuestoId, id)).orderBy(asc(schema.lineas.orden))
const cargosDe = (tx: Tx, lineaId: string) => tx.select().from(schema.lineasCargos)
  .where(eq(schema.lineasCargos.lineaId, lineaId)).orderBy(asc(schema.lineasCargos.orden))
async function anyadir(tx: Tx, id: string, campos: Record<string, string>, cargos: unknown[]) {
  const r = await intentar(tx, id, campos, cargos)
  if (!r.ok) throw new Error(JSON.stringify(r))
  return (await lineasDe(tx, id)).at(-1)!
}
const editar = (tx: Tx, presupuestoId: string, lineaId: string, cargos: unknown[], extra: Record<string, string> = {}) =>
  actualizarArticulo(tx, { presupuestoId, lineaId, cantidad: '1', cargosAdicionales: JSON.stringify(cargos), ...extra })

describe('cargos adicionales', () => {
  it('260227: la persiana da 462,09 € con la guía por cálculo', () => caso(async (tx, id) => {
    const l = await anyadir(tx, id, PERSIANA, [varios('150'), GUIA])
    expect(l).toMatchObject({ precioUnitario: '462.0900', total: '462.09', valoracionCompleta: true, pvpManual: false })
    expect(await cargosDe(tx, l.id)).toMatchObject([
      { orden: 1, articuloCodigo: 'VARIOS', total: '150.00', respetarPrecio: true },
      { orden: 2, articuloCodigo: 'GM653', acabadoCodigo: 'VS', metraje: '3.100', precio: '13.4900', total: '41.82', respetarPrecio: false }])
  }))

  it('938: las cuatro mosquiteras, con cargos por unidad', () => caso(async (tx, id) => {
    const mosquitera = (anchoMm: string, altoMm: string, cantidad = '1') => ({ codigo: 'PSM001', acabadoCodigo: 'VS', anchoMm, altoMm, cantidad })
    await anyadir(tx, id, mosquitera('1370', '1150', '2'), [varios('40')])
    await anyadir(tx, id, mosquitera('900', '2145'), [varios('50'), cargo('GM40X40', { acabadoCodigo: 'VS', largoMm: '4000' })])
    await anyadir(tx, id, mosquitera('880', '2155'), [varios('50')])
    await anyadir(tx, id, mosquitera('920', '2155'), [varios('50')])
    expect((await lineasDe(tx, id)).map(l => l.total)).toEqual(['318.14', '224.80', '193.18', '199.21'])
  }))

  it.each([
    ['sin precio en ese acabado', cargo('GM653', { acabadoCodigo: 'K', largoMm: '1000' }), 'sin precio'],
    ['por m² sin ancho', cargo('PAN16', { largoMm: '2000' }), 'ancho o alto no indicado'],
    ['con recargo por medida', cargo('V420AGS4', { anchoMm: '1500', largoMm: '1500' }), 'recargo por medida'],
    ['por metros sin alto', cargo('GM653', { acabadoCodigo: 'VS' }), 'largo no indicado'],

  ])('un cargo %s deja la línea sin valorar, no más barata', (_n, malo, motivo) => caso(async (tx, id) => {
    const l = await anyadir(tx, id, PERSIANA, [varios('150'), malo])
    expect(l).toMatchObject({ precioUnitario: null, total: null, valoracionCompleta: false })
    expect(l.avisoValoracion).toContain(motivo)
    expect((await cargosDe(tx, l.id)).at(-1)!.total).toBeNull()
  }))

  // Productor da 286,49 en B6: guarda 16,22 en la copia del cargo dentro de la línea. No se imita.
  it.each([
    ['B2', cargo('PAN16', { anchoMm: '800', largoMm: '2000' }), '1.600', '100.80', '371.07'],
    ['B3', cargo('PAN16', { anchoMm: '500', largoMm: '600' }), '0.500', '31.50', '301.77'],
    ['B4', cargo('PAN16', { cantidad: '2', anchoMm: '500', largoMm: '600' }), '1.000', '63.00', '333.27'],
    ['B5', cargo('V420AGS4', { anchoMm: '1010', largoMm: '1510' }), '1.590', '135.74', '406.01'],
    ['B6', cargo('BI', { largoMm: '1230' }), '1.250', '16.23', '286.50'],
  ])('ensayo T10 en Productor, caso %s', (_n, extra, metraje, importe, total) => caso(async (tx, id) => {
    const l = await anyadir(tx, id, PERSIANA, [extra])
    expect(l).toMatchObject({ total, valoracionCompleta: true, avisoValoracion: null })
    expect(await cargosDe(tx, l.id)).toMatchObject([{ metraje, total: importe }])
    const pantalla = (await cargosEnPantalla(tx, [l.id])).get(l.id)!
    expect(calcularFila(pantalla[0]!)).toEqual({ metraje, total: importe })
  }))

  it('rechaza un artículo inexistente y cargos en un artículo que no los admite', () => caso(async (tx, id) => {
    expect(await intentar(tx, id, PERSIANA, [cargo('__NO_EXISTE')])).toMatchObject({ ok: false, errores: { cargosAdicionales: [expect.stringContaining('__NO_EXISTE')] } })
    expect(await intentar(tx, id, { codigo: 'MOCOMP' }, [varios('5')])).toMatchObject({ ok: false })
    expect(await lineasDe(tx, id)).toHaveLength(0)
  }))

  it('el precio del navegador no cuenta sin Respetar PVP', () => caso(async (tx, id) => {
    const l = await anyadir(tx, id, PERSIANA, [{ ...GUIA, precio: '1' }])
    expect(l.precioUnitario).toBe('312.0900')
  }))

  it('sin cargos, un artículo corriente conserva los decimales de su tarifa', () => caso(async (tx, id) => {
    await tx.update(schema.articulosPvp).set({ precio: '0.1234' }).where(eq(schema.articulosPvp.articuloCodigo, 'MOCOMP'))
    expect((await anyadir(tx, id, { codigo: 'MOCOMP' }, [])).precioUnitario).toBe('0.1234')
  }))

  it('al editar se añaden y se quitan, y el total del presupuesto los sigue', () => caso(async (tx, id) => {
    const l = await anyadir(tx, id, PERSIANA, [varios('150')])
    expect(await editar(tx, id, l.id, [varios('150'), GUIA])).toMatchObject({ ok: true })
    expect((await lineasDe(tx, id))[0]).toMatchObject({ precioUnitario: '462.0900', total: '462.09' })
    expect(await editar(tx, id, l.id, [])).toMatchObject({ ok: true })
    expect((await lineasDe(tx, id))[0]).toMatchObject({ precioUnitario: '270.2700', total: '270.27' })
    expect(await cargosDe(tx, l.id)).toHaveLength(0)
    const [p] = await tx.select().from(schema.presupuestos).where(eq(schema.presupuestos.id, id))
    expect(p!.baseImponible).toBe('270.27')
  }))

  it('una línea antigua con el cargo sumado conserva su importe hasta confirmar', () => caso(async (tx, id) => {
    const l = await anyadir(tx, id, PERSIANA, [])
    await tx.update(schema.lineas).set({ precioUnitario: '462.09', total: '462.09' }).where(eq(schema.lineas.id, l.id))
    expect(await actualizarArticulo(tx, { presupuestoId: id, lineaId: l.id, cantidad: '1', referencia: 'SALÓN' })).toMatchObject({ ok: true })
    expect((await lineasDe(tx, id))[0]).toMatchObject({ precioUnitario: '462.0900', referencia: 'SALÓN' })
    expect(await editar(tx, id, l.id, [GUIA])).toMatchObject({ ok: false, confirmar: true, mensaje: expect.stringMatching(/462,09.*270,27.*312,09/) })
    expect((await lineasDe(tx, id))[0]).toMatchObject({ precioUnitario: '462.0900' })
    expect(await cargosDe(tx, l.id)).toHaveLength(0)
    expect(await editar(tx, id, l.id, [varios('150'), GUIA], { confirmarRecalculo: 'si' })).toMatchObject({ ok: true })
    expect((await lineasDe(tx, id))[0]).toMatchObject({ precioUnitario: '462.0900' })
    expect(await cargosDe(tx, l.id)).toHaveLength(2)
  }))

  it('copiar conserva los cargos y el importe', () => caso(async (tx, id) => {
    await anyadir(tx, id, PERSIANA, [varios('150'), GUIA])
    const r = await copiarPresupuesto(tx as unknown as typeof db, { presupuestoId: id, destino: { estrategia: 'MISMO_NUMERO_NUEVA_REVISION' },
      fecha: '2099-01-02', creadoPor: null, opciones: { ...OPCIONES_COPIA_IDENTICA, mapa: MAPA_VACIO } })
    if (!r.ok) throw new Error(JSON.stringify(r))
    const [copia] = await lineasDe(tx, r.presupuestoId)
    expect(copia!.total).toBe('462.09')
    expect(await cargosDe(tx, copia!.id)).toMatchObject([{ articuloCodigo: 'VARIOS', total: '150.00' }, { articuloCodigo: 'GM653', total: '41.82' }])
  }))
})
