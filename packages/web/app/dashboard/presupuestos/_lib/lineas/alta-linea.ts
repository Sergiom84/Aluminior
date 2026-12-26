import { z } from 'zod'
import { eq } from 'drizzle-orm'
import { crearDb, schema } from '@aluminior/db'
import { esquemaLinea } from './esquema-linea.ts'
import { precioSuelto } from '../articulos/precio-suelto.ts'
import { ELEMENTOS_SUELTOS_CON_CARGO } from '../articulos/elemento-suelto.ts'
import type { CargoEntrada, FilaCargo } from '../cargos-adicionales/index.ts'
import { cabeceraAdmitePrecio } from '../precios-manuales/articulo-suelto.ts'
import { valorarEstructura } from '../estructuras/index.ts'
import { guardarLinea, type OpcionHerrajeElegida, type PiezaDespiece,
  type RanuraAcristalamiento, type ValoresLinea } from './guardar-linea.ts'
import type { UnionVisual } from '@aluminior/core/estructuras'
import { altaCerramientoValorado } from '../cerramientos/alta-valorada.ts'
import { comisionDeLineas } from '../gastos/index.ts'

export type EntradaAltaLinea = z.infer<typeof esquemaLinea>
/** `pidePrecio`: la ficha abrirá el diálogo de precio, así que el aviso central sobra. */
export type ResultadoAltaLinea = { ok: true; id: string; mensaje?: string; incompleta?: boolean; pidePrecio?: boolean } |
  { ok: false; errores: Record<string, string[]>; mensaje?: string }

/** El `Cargo VARIOS` del catálogo de mosquiteras es un cargo más, con su precio tecleado. */
function cargosDeAlta(d: EntradaAltaLinea): CargoEntrada[] {
  const varios: CargoEntrada[] = d.cargoVarios ? [{ articuloCodigo: 'VARIOS', acabadoCodigo: null, cantidad: '1',
    anchoMm: null, largoMm: null, precio: d.cargoVarios, respetarPrecio: true }] : []
  return [...varios, ...(d.cargosAdicionales ?? [])]
}

export async function altaLinea(db: ReturnType<typeof crearDb>, d: EntradaAltaLinea,
  opcionesElegidas: string[] = [], catalogoUniones?: readonly UnionVisual[],
): Promise<ResultadoAltaLinea> {
  if (d.tipo === 'CERRAMIENTO') return altaCerramientoValorado(db, d, catalogoUniones, opcionesElegidas)
    const [presupuesto] = await db.select()
      .from(schema.presupuestos)
      .where(eq(schema.presupuestos.id, d.presupuestoId)).limit(1)
    if (!presupuesto) return { ok: false, errores: {}, mensaje: 'Presupuesto no encontrado' }

    let descripcion = d.codigo
    let precioUnitario: number | null = null
    let aviso: string | null = null
    /** Medidas de la línea. El cerramiento las deriva de su composición. */
    let anchoLinea = d.anchoMm ?? null
    let altoLinea = d.altoMm ?? null

    /** Despiece resuelto a persistir en lineas_despiece (trazabilidad + coste). */
    let piezasAPersistir: PiezaDespiece[] = []
    let acristalamientoAPersistir: RanuraAcristalamiento[] = []
    let opcionesHerraje: OpcionHerrajeElegida[] = []
    let comisionPorc: string | null = null
    let comisionable = false
    let pvpManual = false
    let cargos: FilaCargo[] = []
    if (d.tipo === 'ARTICULO') {
      // Los campos opcionales vacíos llegan como 0 por la coerción del esquema.
      // Una medida cero no identifica una pieza: se conserva como ausencia.
      anchoLinea = anchoLinea === 0 ? null : anchoLinea
      altoLinea = altoLinea === 0 ? null : altoLinea
      if (d.cargosAdicionales?.length && !ELEMENTOS_SUELTOS_CON_CARGO.includes(d.codigo))
        return { ok: false, errores: { cargosAdicionales: ['Los cargos adicionales solo se admiten en persianas y mosquiteras sueltas'] } }
      const valoracion = await precioSuelto(db, { presupuestoId: d.presupuestoId, tarifa: presupuesto.tarifa, codigo: d.codigo,
        acabadoCodigo: d.acabadoCodigo, anchoMm: anchoLinea, altoMm: altoLinea, cargos: cargosDeAlta(d) })
      if (!valoracion.ok) return { ok: false, errores: { [valoracion.campo]: [valoracion.error] } }
      descripcion = d.codigo === 'VARIOS' && d.conceptoVarios ? d.conceptoVarios : valoracion.descripcion
      if (d.codigo === 'VARIOS' && d.cantidad === 0 && d.conceptoVarios) {
        precioUnitario = 0
        pvpManual = true
      } else if (d.precioUnitarioManual != null) {
        precioUnitario = Number(d.precioUnitarioManual)
        aviso = null
        pvpManual = true
      } else {
        if (valoracion.comisionPorc !== undefined) {
          comisionPorc = valoracion.comisionPorc
          comisionable = true
        }
        cargos = valoracion.filas
        precioUnitario = valoracion.precio === null ? null : Number(valoracion.precio)
        aviso = valoracion.aviso
      }
    } else {
      comisionPorc = await comisionDeLineas(db, d.presupuestoId)
      const resultado = await valorarEstructura(db, {
        codigo: d.codigo,
        serieCodigo: d.serieCodigo,
        anchoMm: d.anchoMm ?? null,
        altoMm: d.altoMm ?? null,
        vidrioCodigo: d.vidrioCodigo,
        varianteAcristalamiento: d.varianteAcristalamiento,
        opcionAcristalamiento: d.opcionAcristalamiento,
        acabadoCodigo: d.acabadoCodigo,
        acabadoAccesoriosCodigo: d.acabadoAccesoriosCodigo ?? (d.acabadoCodigo === 'L' ? 'L' : 'UNI'),
        // Por unidad, como Productor: MO y MOCOL dentro del despiece y del
        // precio unitario; el total es Cdad × Precio (banco, iteración 5).
        horasFabricacion: d.horasFabricacion,
        horasColocacion: d.horasColocacion,
        tarifa: presupuesto.tarifa,
        opcionesHerraje: opcionesElegidas,
        comisionPorc,
      })
      if (!resultado.ok) return { ok: false, errores: resultado.errores }
      descripcion = resultado.descripcion
      if (d.precioUnitarioManual != null) {
        precioUnitario = Number(d.precioUnitarioManual)
        aviso = null
        pvpManual = true
      } else {
        precioUnitario = resultado.precioUnitario
        aviso = resultado.aviso
      }
      piezasAPersistir = resultado.piezas
      acristalamientoAPersistir = resultado.acristalamiento
      opcionesHerraje = resultado.opcionesHerraje
    }
    const total = precioUnitario === null
      ? null
      : Math.round(precioUnitario * d.cantidad * 100) / 100

    const valores: ValoresLinea = {
      id: d.solicitudId,
      presupuestoId: d.presupuestoId,
      articuloCodigo: d.tipo === 'ARTICULO' ? d.codigo : null,
      acabadoArticuloCodigo: d.tipo === 'ARTICULO' ? d.acabadoCodigo : null,
      descripcion,
      ...(d.tipo === 'ARTICULO' && d.codigo === 'VARIOS' && d.conceptoVarios ? { descripcionManual: true } : {}),
      referencia: d.referencia,
      cantidad: String(d.cantidad),
      anchoMm: anchoLinea,
      altoMm: altoLinea,
      precioUnitario: precioUnitario === null ? null : String(precioUnitario),
      total: total === null ? null : String(total),
      valoracionCompleta: precioUnitario !== null,
      avisoValoracion: aviso,
      ...(pvpManual ? { pvpManual: true } : {}),
    }

    await guardarLinea(db, d.tipo === 'ESTRUCTURA'
        ? {
            tipo: 'ESTRUCTURA',
            valores,
            comisionPorc,
            estructura: {
              serieCodigo: d.serieCodigo ?? '',
              estructuraCodigo: d.codigo,
              opcionAcristalamiento: d.opcionAcristalamiento,
              acabadoCodigo: d.acabadoCodigo,
              accesoriosAcabado: d.acabadoAccesoriosCodigo,
              piezas: piezasAPersistir,
              acristalamiento: acristalamientoAPersistir,
              opcionesHerraje,
            },
          }
        : { tipo: 'ARTICULO', valores, cargos, ...(comisionable ? { comisionPorc } : {}) })

    return { ok: true, id: d.presupuestoId, mensaje: aviso ?? undefined, ...(precioUnitario === null ? { incompleta: true,
      ...(d.tipo === 'ARTICULO' && cabeceraAdmitePrecio(presupuesto) ? { pidePrecio: true } : {}) } : {}) }
}
