import { plantillaDiseno, UNIONES_VISUALES } from './diseno.ts'
import { unionAdmitida, type CatalogoAdmision } from './catalogo-uniones.ts'
import { cotasEfectivasModulo, cotasModuloValidas } from './cotas-cerramiento.ts'
import { compactoModuloValido, mosquiteraModuloValida, tapajuntasModuloValido } from './compacto-cerramiento.ts'
import { cargosModuloValidos } from './cargos-modulo.ts'
import { disenoPropioModuloValido } from './diseno-propio-cerramiento.ts'
import { preciosManualesValidos } from '../precios/precio-manual.ts'
import { resolverGeometriaFi1Ofi } from './geometria-1ofi.ts'
import { resolverGeometriaComposicion } from './geometria-composicion.ts'
import { materialesModuloValidos, materialesUnionValidos } from './materiales-cerramiento.ts'
import { tipoUnionValido } from './tipo-union.ts'
import { invisibleValido } from './elemento-invisible.ts'
import { ID_TAPAJUNTAS_CONJUNTO, tapajuntasConjuntoValido } from './tapajuntas-conjunto.ts'
import { anclajesV3Validos, VERSION_COMPOSICION_CERRAMIENTO } from './composicion-cerramiento.ts'
import type { ConfiguracionCerramiento } from './cerramiento.ts'
import { estructuraSinDibujo } from './sin-dibujo.ts'
import { VERSION_CONFIGURACION_CERRAMIENTO } from './versiones-cerramiento.ts'

function acabadoAccesoriosValido(valor: unknown): boolean {
  if (valor === undefined) return true
  return typeof valor === 'string' && valor.trim().length > 0 && valor.length <= 20 && valor === valor.trim()
}

/**
 * Guarda de datos recibidos del navegador o leídos de la base. Al escribir se
 * pasa el catálogo cargado; al leer un snapshot guardado, `CATALOGO_SNAPSHOT`.
 */
export function esConfiguracionCerramiento(
  valor: unknown,
  catalogo: CatalogoAdmision = UNIONES_VISUALES,
): valor is ConfiguracionCerramiento {
  if (!valor || typeof valor !== 'object') return false
  const candidato = valor as Partial<ConfiguracionCerramiento>
  if ((candidato.version !== 1 && candidato.version !== VERSION_CONFIGURACION_CERRAMIENTO &&
      candidato.version !== VERSION_COMPOSICION_CERRAMIENTO) ||
      !Array.isArray(candidato.modulos) || !Array.isArray(candidato.uniones) ||
      candidato.modulos.length === 0 ||
      candidato.uniones.length !== candidato.modulos.length - 1 ||
      (Object.hasOwn(candidato, 'repartoUniones') && candidato.repartoUniones !== 'PIEZAS') ||
      !preciosManualesValidos(candidato.preciosManuales) ||
      (candidato.tapajuntas !== undefined && (candidato.version !== VERSION_COMPOSICION_CERRAMIENTO ||
        !tapajuntasConjuntoValido(candidato.tapajuntas))) ||
      !acabadoAccesoriosValido(candidato.acabadoAccesoriosCodigo)) return false
  const modulosValidos = candidato.modulos.every((modulo) => {
    if (!modulo || typeof modulo.id !== 'string' || typeof modulo.estructuraCodigo !== 'string' ||
      !Number.isFinite(modulo.anchoMm) || modulo.anchoMm <= 0 ||
      !Number.isFinite(modulo.altoMm) || modulo.altoMm <= 0) return false
    if (candidato.version !== VERSION_COMPOSICION_CERRAMIENTO &&
      (Object.hasOwn(modulo, 'anclaje') || Object.hasOwn(modulo, 'materiales') || Object.hasOwn(modulo, 'cotas') || Object.hasOwn(modulo, 'compacto') || Object.hasOwn(modulo, 'tapajuntas') || Object.hasOwn(modulo, 'mosquitera') || Object.hasOwn(modulo, 'invisible') || Object.hasOwn(modulo, 'cargos') || Object.hasOwn(modulo, 'disenoPropio'))) return false
    if (modulo.tuboSuperior !== undefined && (candidato.version !== VERSION_COMPOSICION_CERRAMIENTO ||
      modulo.tuboSuperior !== 'GMTUB60X60' || modulo.altoMm <= 60 || modulo.compacto || modulo.invisible)) return false
    if (!invisibleValido(modulo.invisible) || !cargosModuloValidos(modulo.cargos)) return false
    if (!materialesModuloValidos(modulo.materiales) || !cotasModuloValidas(modulo.cotas, modulo.altoMm, modulo.anchoMm) || !compactoModuloValido(modulo.compacto) || !tapajuntasModuloValido(modulo.tapajuntas) || !mosquiteraModuloValida(modulo.mosquitera)) return false
    if (!disenoPropioModuloValido(modulo.disenoPropio, modulo.anchoMm, modulo.altoMm, cotasEfectivasModulo(modulo))) return false
    if (modulo.sinDibujo === true) {
      const dibujada = plantillaDiseno(modulo.estructuraCodigo)
      // Una línea guardada antes de que su estructura se dibujara sigue siendo válida.
      if (dibujada ? !dibujada.antesSinDibujo : !estructuraSinDibujo(modulo.estructuraCodigo)) return false
      if (modulo.disenoPropio || Object.hasOwn(modulo, 'fiMm')) return false
      return true
    }
    if (modulo.sinDibujo !== undefined) return false
    const plantilla = plantillaDiseno(modulo.estructuraCodigo)
    if (!plantilla) return false
    if (!modulo.disenoPropio && !resolverGeometriaComposicion(plantilla.composicion, modulo.anchoMm, modulo.altoMm).valido) return false
    const tieneFi = Object.hasOwn(modulo, 'fiMm')
    if (candidato.version === 1) return !tieneFi
    if (plantilla.codigo !== '1OFI') return !tieneFi
    if (!tieneFi) return true
    return resolverGeometriaFi1Ofi(modulo.anchoMm, modulo.altoMm, modulo.fiMm).valido
  })
  const unionesValidas = candidato.uniones.every((union) =>
    union && typeof union.id === 'string' && typeof union.codigo === 'string' &&
    (candidato.version === VERSION_COMPOSICION_CERRAMIENTO || !Object.hasOwn(union, 'materiales')) &&
    materialesUnionValidos(union.materiales) && tipoUnionValido(union.tipo) &&
    unionAdmitida(union, catalogo) &&
    Number.isFinite(union.longitudMm) && union.longitudMm > 0 &&
    Number.isFinite(union.grosorMm))
  const ids = [...candidato.modulos.map((modulo) => modulo.id),
    ...candidato.uniones.map((union) => union.id)]
  const versionCoherente = candidato.version === VERSION_COMPOSICION_CERRAMIENTO
    ? anclajesV3Validos(candidato.modulos, candidato.uniones)
    : candidato.version === 1 || candidato.modulos.some((modulo) => Object.hasOwn(modulo, 'fiMm'))
  return modulosValidos && unionesValidas && versionCoherente && new Set(ids).size === ids.length &&
    !ids.includes(ID_TAPAJUNTAS_CONJUNTO)
}
