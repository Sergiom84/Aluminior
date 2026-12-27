/**
 * Compacto de persiana y tapajuntas por módulo del cerramiento (E5).
 *
 * Cada módulo de una composición v3 puede incorporar un compacto de persiana
 * (COM001-COM017), con su altura de cajón, acabado, opciones de guía central o
 * motor, y eventual altura total cuando cubre fijos inferiores/superiores, así
 * como un tapajuntas/premarco (GMT001-GMT023, TAP40).
 */
import type { AccesorioLineaCatalogo, CompactoLineaCatalogo } from '../despiece/linea-catalogo/tipos.ts'
import type { ConfiguracionCerramiento, ModuloCerramiento } from './cerramiento.ts'
import { composicionExplicita } from './composicion-cerramiento.ts'

export interface CompactoModulo {
  estructuraCodigo: string
  altoCajonMm: number
  /** Elegido en `Cajón (mm)`: deja de seguir al alto. */
  cajonManual?: boolean
  acabadoCodigo?: string
  opciones?: readonly string[]
  alturaTotalMm?: number
  vueloIzquierdoMm?: number
  vueloDerechoMm?: number
  posicionGuiaCentralMm?: number
  descuentoVerticalMm?: number
  descontarHueco?: boolean
  /** Conjunto de guía de persiana izquierda (familia 051, p. ej. GMG010). */
  guiaIzquierda?: string
  /** Guía de persiana derecha. Si no se indica, Productor usa la misma que la izquierda. */
  guiaDerecha?: string
  /** Acabado específico para las guías de persiana (`CompAccAcaGuias`); si se omite, hereda el del compacto/ventana. */
  acabadoGuiasCodigo?: string
}

export interface TapajuntasModulo {
  estructuraCodigo: string
  acabadoCodigo?: string
  opciones?: readonly string[]
  descontarHueco?: boolean
}

/** Mosquitera de catálogo (familia 101) montada en la ventana. Sin acabado propio toma el de la ventana. */
export interface MosquiteraModulo {
  estructuraCodigo: string
  acabadoCodigo?: string
}

export function mosquiteraModuloValida(valor: unknown): valor is MosquiteraModulo | undefined {
  if (valor === undefined) return true
  if (!valor || typeof valor !== 'object' || Array.isArray(valor)) return false
  const m = valor as Partial<MosquiteraModulo>
  if (typeof m.estructuraCodigo !== 'string' || !m.estructuraCodigo.trim()) return false
  return m.acabadoCodigo === undefined || (typeof m.acabadoCodigo === 'string' && Boolean(m.acabadoCodigo.trim()))
}

export function compactoModuloValido(valor: unknown): valor is CompactoModulo | undefined {
  if (valor === undefined) return true
  if (!valor || typeof valor !== 'object' || Array.isArray(valor)) return false
  const c = valor as Partial<CompactoModulo>
  if (typeof c.estructuraCodigo !== 'string' || !c.estructuraCodigo.trim()) return false
  if (typeof c.altoCajonMm !== 'number' || !Number.isFinite(c.altoCajonMm) || c.altoCajonMm <= 0) return false
  if (c.cajonManual !== undefined && typeof c.cajonManual !== 'boolean') return false
  if (c.acabadoCodigo !== undefined && (typeof c.acabadoCodigo !== 'string' || !c.acabadoCodigo.trim())) return false
  if (c.opciones !== undefined && (!Array.isArray(c.opciones) || c.opciones.some(o => typeof o !== 'string' || !o.trim()))) return false
  if (c.alturaTotalMm !== undefined && (typeof c.alturaTotalMm !== 'number' || !Number.isFinite(c.alturaTotalMm) || c.alturaTotalMm <= 0)) return false
  if (c.vueloIzquierdoMm !== undefined && (typeof c.vueloIzquierdoMm !== 'number' || !Number.isFinite(c.vueloIzquierdoMm) || c.vueloIzquierdoMm < 0)) return false
  if (c.vueloDerechoMm !== undefined && (typeof c.vueloDerechoMm !== 'number' || !Number.isFinite(c.vueloDerechoMm) || c.vueloDerechoMm < 0)) return false
  if (c.posicionGuiaCentralMm !== undefined && (typeof c.posicionGuiaCentralMm !== 'number' || !Number.isFinite(c.posicionGuiaCentralMm) || c.posicionGuiaCentralMm < 0)) return false
  if (c.descuentoVerticalMm !== undefined && (typeof c.descuentoVerticalMm !== 'number' || !Number.isFinite(c.descuentoVerticalMm) || c.descuentoVerticalMm < 0)) return false
  if (c.descontarHueco !== undefined && typeof c.descontarHueco !== 'boolean') return false
  if (c.guiaIzquierda !== undefined && (typeof c.guiaIzquierda !== 'string' || !c.guiaIzquierda.trim())) return false
  if (c.guiaDerecha !== undefined && (typeof c.guiaDerecha !== 'string' || !c.guiaDerecha.trim())) return false
  if (c.acabadoGuiasCodigo !== undefined && (typeof c.acabadoGuiasCodigo !== 'string' || !c.acabadoGuiasCodigo.trim())) return false
  return true
}

export function tapajuntasModuloValido(valor: unknown): valor is TapajuntasModulo | undefined {
  if (valor === undefined) return true
  if (!valor || typeof valor !== 'object' || Array.isArray(valor)) return false
  const t = valor as Partial<TapajuntasModulo>
  if (typeof t.estructuraCodigo !== 'string' || !t.estructuraCodigo.trim()) return false
  if (t.acabadoCodigo !== undefined && (typeof t.acabadoCodigo !== 'string' || !t.acabadoCodigo.trim())) return false
  if (t.opciones !== undefined && (!Array.isArray(t.opciones) || t.opciones.some(o => typeof o !== 'string' || !o.trim()))) return false
  if (t.descontarHueco !== undefined && typeof t.descontarHueco !== 'boolean') return false
  return true
}

/**
 * Compacto efectivo que recibe el motor de despiece para el módulo.
 * Sin acabado propio toma el de la ventana (el del elemento antes que el general de
 * la línea), como Productor (260673: cajón en K con general L; 260504 de pruebas,
 * 12/11/2026: ventana L con accesorios UNI da compacto, lamas y guías en L; 970 de
 * EMP0016: VS). El de accesorios solo se usa si la línea no tiene acabado.
 * Sin opciones guardadas no se suponen aquí: el despiece toma las predeterminadas
 * del catálogo (`EstructurasOpcOpciones`, 0033) o, sin él, lo declara incompleto.
 */
export function compactoEfectivoModulo(
  modulo: Pick<ModuloCerramiento, 'compacto' | 'materiales'>,
  cerramiento: { acabadoCodigo?: string | null; acabadoAccesoriosCodigo?: string | null },
): CompactoLineaCatalogo | null {
  if (!modulo.compacto) return null
  const c = modulo.compacto
  const acabado = c.acabadoCodigo?.trim().toUpperCase() ||
    modulo.materiales?.acabadoCodigo?.trim().toUpperCase() ||
    cerramiento.acabadoCodigo?.trim().toUpperCase() ||
    cerramiento.acabadoAccesoriosCodigo?.trim().toUpperCase() ||
    'UNI'
  return {
    estructura: c.estructuraCodigo.trim().toUpperCase(),
    acabado,
    opciones: c.opciones ?? [],
    altoCajonMm: c.altoCajonMm,
    vueloIzquierdoMm: c.vueloIzquierdoMm ?? 0,
    vueloDerechoMm: c.vueloDerechoMm ?? 0,
    posicionGuiaCentralMm: c.posicionGuiaCentralMm ?? 0,
    descuentoVerticalMm: c.descuentoVerticalMm ?? 0,
    ...(c.alturaTotalMm !== undefined ? { alturaTotalMm: c.alturaTotalMm } : {}),
    ...(c.guiaIzquierda?.trim() ? { guiaIzquierda: c.guiaIzquierda.trim().toUpperCase() } : {}),
    ...(c.guiaDerecha?.trim() ? { guiaDerecha: c.guiaDerecha.trim().toUpperCase() } : {}),
    ...(c.acabadoGuiasCodigo?.trim() ? { acabadoGuias: c.acabadoGuiasCodigo.trim().toUpperCase() } : {}),
  }
}

export function accesoriosEfectivosModulo(
  modulo: Pick<ModuloCerramiento, 'tapajuntas' | 'mosquitera' | 'tuboSuperior' | 'materiales'>,
  cerramiento: { acabadoCodigo?: string | null },
): readonly AccesorioLineaCatalogo[] {
  const tubos = modulo.tuboSuperior ? [{
    estructura: modulo.tuboSuperior,
    acabado: (modulo.materiales?.acabadoCodigo || cerramiento.acabadoCodigo)?.trim().toUpperCase() || 'UNI',
    opciones: ['G1O1'],
  }] : []
  // Mide la ventana ya sin cajón y lleva su acabado: 30 de 30 líneas de la 0016 (23/12/2026).
  const mosquiteras = modulo.mosquitera ? [{
    estructura: modulo.mosquitera.estructuraCodigo.trim().toUpperCase(),
    acabado: (modulo.mosquitera.acabadoCodigo || modulo.materiales?.acabadoCodigo || cerramiento.acabadoCodigo)
      ?.trim().toUpperCase() || 'UNI',
    opciones: [],
  }] : []
  if (!modulo.tapajuntas) return [...tubos, ...mosquiteras]
  const t = modulo.tapajuntas
  const acabado = t.acabadoCodigo?.trim().toUpperCase() ||
    modulo.materiales?.acabadoCodigo?.trim().toUpperCase() ||
    cerramiento.acabadoCodigo?.trim().toUpperCase() ||
    'UNI'
  return [...tubos, ...mosquiteras, {
    estructura: t.estructuraCodigo.trim().toUpperCase(),
    acabado,
    opciones: t.opciones ?? ['G1O0', 'G2O0', 'G3O0', 'G4O0'],
  }]
}

export interface CambiosComplementosModulo {
  compacto?: CompactoModulo | null
  tapajuntas?: TapajuntasModulo | null
  mosquitera?: MosquiteraModulo | null
  tuboSuperior?: ModuloCerramiento['tuboSuperior'] | null
}

function aplicarComplementos(modulo: ModuloCerramiento, cambios: CambiosComplementosModulo): ModuloCerramiento {
  const { compacto: _c, tapajuntas: _t, mosquitera: _m, tuboSuperior: _tubo, ...base } = modulo
  const compacto = Object.hasOwn(cambios, 'compacto') ? cambios.compacto ?? undefined : modulo.compacto
  const tuboSuperior = Object.hasOwn(cambios, 'tuboSuperior') ? cambios.tuboSuperior : modulo.tuboSuperior
  const tapajuntas = Object.hasOwn(cambios, 'tapajuntas') ? cambios.tapajuntas ?? undefined : modulo.tapajuntas
  const mosquitera = Object.hasOwn(cambios, 'mosquitera') ? cambios.mosquitera ?? undefined : modulo.mosquitera
  return {
    ...base,
    ...(compacto ? { compacto } : {}),
    ...(tuboSuperior ? { tuboSuperior } : {}),
    ...(mosquitera ? { mosquitera } : {}),
    ...(tapajuntas ? { tapajuntas } : {}),
  }
}

export function asignarComplementosModulos(
  configuracion: ConfiguracionCerramiento,
  ids: readonly string[],
  cambios: CambiosComplementosModulo,
): ConfiguracionCerramiento {
  const destino = new Set(ids)
  if (!configuracion.modulos.some((modulo) => destino.has(modulo.id))) return configuracion
  const base = composicionExplicita(configuracion)
  return { ...base, modulos: base.modulos.map((m) => destino.has(m.id) ? aplicarComplementos(m, cambios) : m) }
}

/**
 * Módulos de la fila superior del cerramiento, en orden de módulo: aquellos cuya
 * cadena de anclajes desde la raíz no pasa por ningún anclaje `'abajo'` (`UnionVH = 'H'`).
 * En Productor (`VAccesorios.nModulo`, familia 100), el índice `1..N` del compacto
 * numera siempre las columnas de la fila superior, incluso cuando un módulo inferior
 * se insertó con `Orden` menor que otro superior (demostrado en los 50+ GRUPO multifila
 * con compacto de EMP0013–EMP0016; en la 0016: presupuestos 871, 881, 1029, 1124,
 * 1263, 1339 y 1368).
 */
export function modulosSuperioresCerramiento(
  modulos: readonly Pick<ModuloCerramiento, 'id' | 'anclaje'>[],
): readonly string[] {
  const porId = new Map(modulos.map(m => [m.id, m]))
  const esSuperior = (id: string, visitados = new Set<string>()): boolean => {
    if (visitados.has(id)) return false
    visitados.add(id)
    const m = porId.get(id)
    if (!m?.anclaje) return true
    if (m.anclaje.lado === 'abajo') return false
    return esSuperior(m.anclaje.moduloId, visitados)
  }
  return modulos.filter(m => esSuperior(m.id)).map(m => m.id)
}

/**
 * Índice en `modulos` al que corresponde `nModulo` de `VAccesorios` (familia 100):
 * `0` solo cuando el cerramiento tiene un único módulo; `1..N` sobre la fila superior
 * (`modulosSuperioresCerramiento`). Devuelve `null` si está fuera de rango.
 */
export function indiceModuloCompacto(
  modulos: readonly Pick<ModuloCerramiento, 'id' | 'anclaje'>[],
  nModulo: number | null,
): number | null {
  if (nModulo === null || !Number.isInteger(nModulo)) return null
  if (nModulo === 0) return modulos.length === 1 ? 0 : null
  const superiores = modulosSuperioresCerramiento(modulos)
  if (nModulo < 1 || nModulo > superiores.length) return null
  const id = superiores[nModulo - 1]!
  const indice = modulos.findIndex(m => m.id === id)
  return indice >= 0 ? indice : null
}
