import { opcionesAcristalamientoDeSerie } from './acristalamiento-serie.ts'
import { partidasValoracion } from './partidas-valoracion.ts'
import type { PartidaValoracionCerramiento } from '@aluminior/core/estructuras'
import type { AccesorioLineaCatalogo, CompactoLineaCatalogo, EntradaLineaCatalogo, FilaPlantillaCatalogo } from '@aluminior/core/despiece'
import { resolverMaterialesEstructura } from './materiales-estructura.ts'
import { incidenciaPrecioEnTabla, lineaValorable, precioConComision, type PiezaSinPrecio, type PrecioManual } from '@aluminior/core/precios'
import { leerCatalogoPreciosTabla } from '../precios-tabla/index.ts'
import type { ClienteEscritura } from '../cliente-db.ts'
import type {
  OpcionHerrajeElegida, PiezaDespiece, RanuraAcristalamiento,
} from '../lineas/guardar-linea.ts'
import { resolverAcristalamientoEstructura } from './acristalamiento-estructura.ts'
import { resolverOpcionesHerraje, ErrorSeleccionHerraje } from './herraje.ts'
import { valorarConCatalogo } from './catalogo-despiece/valorar-con-catalogo.ts'
import { MOTIVO_HORAS_SIN_CATALOGO, piezasHorasSinValorar } from './horas-por-unidad.ts'
import { validarCotasEntrada } from './cotas-entrada.ts'
import { erroresMedidasCatalogo } from './medidas-catalogo.ts'
import {
  articulosAmbiguos, avisoAmbiguos,
} from './pvp-articulos.ts'

export interface EntradaValoracionEstructura {
  codigo: string
  serieCodigo: string | null
  anchoMm: number | null
  altoMm: number | null
  vidrioCodigo: string | null
  opcionAcristalamiento?: number
  varianteAcristalamiento: '1' | '2'
  acabadoCodigo: string | null
  /** Acabado de accesorios (Acabado2); omitido conserva UNI. */
  acabadoAccesoriosCodigo?: string | null
  /** Compacto de persiana de la línea; solo lo valora el catálogo de despiece completo. */
  compacto?: CompactoLineaCatalogo | null
  /** Mosquitera y tapajuntas de la línea; solo catálogo completo. */
  accesorios?: readonly AccesorioLineaCatalogo[] | null
  /**
   * Horas manuales por unidad (`HorasAdFabr`, `HorasColoc`), texto decimal. Solo
   * el catálogo completo las valora; sin él dejan la línea incompleta.
   */
  horasFabricacion?: string | null
  horasColocacion?: string | null
  /** Cotas de la instancia (`VEstructurasVariables`: FI, FS, F…); solo catálogo completo. */
  cotas?: Readonly<Record<string, number>>
  /** `Comisión` % de la cabecera con `Sumar Comisión`: multiplica el precio de la línea. */
  comisionPorc?: string | null
  tarifa: number
  /** Ausente: catálogo por defecto. Vacío explícito: opciones visibles desmarcadas. */
  opcionesHerraje?: readonly string[]
  opcionesPorDefecto?: boolean
  trazabilidad?: boolean
  /** Precios del operador para piezas sin PVP; solo los usa el catálogo completo. */
  preciosManuales?: readonly PrecioManual[]
  /**
   * Plantilla del diseño propio (divisiones, hojas o cotas cambiadas en el diseñador):
   * sustituye a la de catálogo. Solo la valora el catálogo de despiece completo.
   */
  plantillaPropia?: readonly FilaPlantillaCatalogo[]
  /** Tapajuntas que rodea un conjunto: se corta por tramos; solo catálogo completo. */
  contorno?: EntradaLineaCatalogo['contorno']
}

export type ResultadoValoracionEstructura =
  | { ok: false; errores: Record<string, string[]> }
  | {
      ok: true
      descripcion: string
      precioUnitario: number | null
      aviso: string | null
      piezas: PiezaDespiece[]
      acristalamiento: RanuraAcristalamiento[]
      opcionesHerraje: OpcionHerrajeElegida[]
      partidas?: PartidaValoracionCerramiento[]
      materialCompleto?: boolean
      /** `catalogo`: despiece completo de Productor (fase-7/06); si falta, la vía anterior. */
      motor?: 'catalogo' | 'anterior'
      /** Piezas sin PVP en la tarifa (solo catálogo completo). */
      sinPrecio?: PiezaSinPrecio[]
    }

/**
 * Caso de uso completo de valoración de UNA estructura.
 *
 * Extraído de la server action sin cambiar consultas, precedencias, redondeos
 * ni mensajes. La acción valida el formulario y coordina; este módulo lee el
 * catálogo, calcula y devuelve todos los satélites listos para persistir.
 */
export async function valorarEstructura(
  cliente: ClienteEscritura,
  entrada: EntradaValoracionEstructura,
): Promise<ResultadoValoracionEstructura> {
  const r = await valorarSinComision(cliente, entrada)
  if (!r.ok || r.precioUnitario === null || !entrada.comisionPorc) return r
  // El despiece conserva los importes base; la comisión solo cambia el precio de la línea.
  return { ...r, precioUnitario: Number(precioConComision(String(r.precioUnitario), entrada.comisionPorc)) }
}

async function valorarSinComision(
  cliente: ClienteEscritura,
  entrada: EntradaValoracionEstructura,
): Promise<ResultadoValoracionEstructura> {
  const cotasEntrada = validarCotasEntrada(entrada.cotas)
  if (!cotasEntrada.ok) return { ok: false, errores: { cotas: [cotasEntrada.error] } }
  const erroresMedidas = erroresMedidasCatalogo({ ...entrada, cotas: cotasEntrada.cotas })
  if (erroresMedidas) return { ok: false, errores: erroresMedidas }
  const numero = entrada.opcionAcristalamiento ?? 1
  if (!Number.isInteger(numero) || numero < 1 || numero > 5) return { ok: false, errores: { opcionAcristalamiento: ['Opción de acristalamiento inválida'] } }
  if (numero !== 1) {
    const opciones = await opcionesAcristalamientoDeSerie(cliente, entrada.serieCodigo ?? '')
    if (!opciones.some(o => o.numero === numero)) return { ok: false, errores: { opcionAcristalamiento: ['Opción no disponible para la serie'] } }
  }
  const catalogo = await valorarConCatalogo(cliente, { ...entrada, cotas: cotasEntrada.cotas })
  if (catalogo) return catalogo
  if (entrada.compacto || entrada.accesorios?.length) {
    return { ok: false, errores: { compacto: ['Los accesorios de línea necesitan el catálogo de despiece completo'] } }
  }
  // Sin catálogo las horas no se valoran, pero tampoco se pierden: filas sin
  // coste y línea incompleta. Bloquear el alta dejaba sin presupuesto a quien
  // no tiene el catálogo cargado; omitirlas daba un total menor como completo.
  const horasSinValorar = piezasHorasSinValorar(entrada)
  if (Object.keys(cotasEntrada.cotas).length) {
    return { ok: false, errores: { cotas: ['Las cotas de instancia requieren el catálogo completo'] } }
  }
  const material = await resolverMaterialesEstructura(cliente, entrada)
  if (!material.ok) return { ok: false, errores: material.errores }
  if (entrada.anchoMm === null || entrada.altoMm === null || !entrada.serieCodigo) throw new Error('Material válido sin medidas')
  const { estructura, plantillaResuelta, genericos, sinResolver, sinResolverAsoc,
    variantesAplicadas, cotas, despiece, valoracion, piezas, pvp } = material
  let precioUnitario: number | null = material.precioUnitario

  const acristalamiento = await resolverAcristalamientoEstructura(cliente, {
    serieCodigo: entrada.serieCodigo,
    estructuraCodigo: entrada.codigo,
    vidrioCodigo: entrada.vidrioCodigo,
    varianteAcristalamiento: entrada.varianteAcristalamiento,
    opcionAcristalamiento: entrada.opcionAcristalamiento,
    acabadoCodigo: entrada.acabadoCodigo,
    anchoMm: entrada.anchoMm,
    altoMm: entrada.altoMm,
    tarifa: entrada.tarifa,
    plantillaResuelta,
    genericos,
    cotas,
    despiece,
    // El acristalamiento conserva su suma parcial interna; los bloqueos del
    // material impiden publicar esa suma como un precio completo.
    precioInicial: valoracion.importe,
    trazabilidad: entrada.trazabilidad,
  })
  if (!acristalamiento.ok) return acristalamiento
  precioUnitario = acristalamiento.precio
  piezas.push(...acristalamiento.piezas, ...horasSinValorar)

  // La vía anterior tampoco acredita un precio dimensional ni una configuración ausente.
  const codigosMateriales = new Set(despiece.piezas.map(p => p.articuloCodigo))
  const adicionales = [...new Set(piezas.map(p => p.articuloCodigo))].filter(c => !codigosMateriales.has(c))
  const preciosTabla = await leerCatalogoPreciosTabla(cliente, adicionales, entrada.tarifa)
  const bloqueosTabla = new Map([...material.bloqueosPrecioTabla, ...adicionales.flatMap(c => {
    const aviso = incidenciaPrecioEnTabla(c, preciosTabla.get(c)?.precioEnTabla ?? null)
    return aviso ? [[c, aviso] as const] : []
  })])
  for (const p of piezas) if (bloqueosTabla.has(p.articuloCodigo)) { p.costeUnitario = null; p.costeTotal = null }
  const problemas = [...acristalamiento.problemas, ...bloqueosTabla.values()]
  if (horasSinValorar.length) problemas.push(MOTIVO_HORAS_SIN_CATALOGO)
  // Faltar un precio y sobrar son incidencias distintas y se arreglan en sitios
  // distintos del catálogo, así que cada una tiene su aviso. Los ambiguos se
  // RESTAN de `sinPrecio` antes de contarlos: sin eso, el mismo artículo salía
  // en los dos mensajes y el operador leía a la vez que no tiene precio y que
  // tiene varios, sin poder saber cuántos artículos distintos hay.
  const ambiguos = articulosAmbiguos(pvp)
  const avisoAmbiguo = avisoAmbiguos(ambiguos, 'artículos del despiece')
  if (avisoAmbiguo) problemas.push(avisoAmbiguo)
  const soloAmbiguos = new Set(ambiguos)
  const sinPrecio = valoracion.sinPrecio.filter((codigo) => !soloAmbiguos.has(codigo))
  if (sinResolver.size) {
    problemas.push(
      `${sinResolver.size} ranuras de perfil que la serie ${entrada.serieCodigo} no resuelve (quedan sin valorar)`,
    )
  }
  if (sinResolverAsoc.size) {
    problemas.push(
      `${sinResolverAsoc.size} ranuras de asociado sin valorar (herrajes, escuadras y mano de obra: pendiente)`,
    )
  }
  problemas.push(...lineaValorable({
    incalculables: despiece.incalculables,
    sinPrecio,
    sinMedida: valoracion.sinMedida,
    variablesFaltantes: despiece.variablesFaltantes,
  }).motivos)

  let aviso: string | null = null
  if (problemas.length) {
    precioUnitario = null
    aviso = `Importe incompleto: ${problemas.join('; ')}.`
  } else {
    const informativos: string[] = []
    if (variantesAplicadas > 0) {
      const nombreVariante = entrada.varianteAcristalamiento === '2' ? 'doble' : 'sencillo'
      informativos.push(
        `variante de cristal ${nombreVariante} en ${variantesAplicadas} componentes`,
      )
    }
    informativos.push(...despiece.avisos)
    if (informativos.length) aviso = `Valorado con avisos: ${informativos.join('; ')}.`
  }

  let opcionesHerraje: OpcionHerrajeElegida[]
  try {
    opcionesHerraje = await resolverOpcionesHerraje(cliente, {
      serieCodigo: entrada.serieCodigo, estructuraCodigo: entrada.codigo, elegidas: entrada.opcionesHerraje ?? [],
    })
  } catch (error) {
    if (error instanceof ErrorSeleccionHerraje) return { ok: false, errores: { opcionHerraje: [error.message] } }
    throw error
  }
  return {
    ok: true,
    motor: 'anterior',
    descripcion: estructura.descripcion,
    precioUnitario,
    aviso,
    piezas,
    acristalamiento: acristalamiento.acristalamiento,
    opcionesHerraje,
    materialCompleto: sinResolver.size === 0 && sinResolverAsoc.size === 0 &&
      despiece.incalculables === 0 && valoracion.sinMedida.length === 0 &&
      despiece.piezas.every(p => material.mapa.has(p.articuloCodigo)) &&
      acristalamiento.materialCompleto !== false && bloqueosTabla.size === 0,
    partidas: [...(entrada.trazabilidad ? partidasValoracion(valoracion.lineas, entrada, 'MATERIALES', material.filasPvp) : []),
      ...(acristalamiento.partidas ?? [])].map((p, ordinal) => bloqueosTabla.has(p.articuloCodigo)
        ? { ...p, ordinal, precioUnitario: null, importeExacto: null, criterioPrecio: 'SIN_PRECIO',
          acabadoCodigo: null, incidencia: bloqueosTabla.get(p.articuloCodigo)! }
        : { ...p, ordinal }),
  }
}
