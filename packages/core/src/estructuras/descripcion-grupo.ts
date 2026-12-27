/**
 * Descripción generada de la línea GRUPO, al aceptar el cerramiento.
 *
 * Un bloque por elemento, en el orden de `configuracion.modulos`. Las medidas
 * son las nominales del elemento, no las de fabricación ni las del conjunto.
 * La unión no entra. Sin I/O: los nombres ya vienen resueltos. El color es el
 * del elemento si tiene acabado propio y, si no, el de la línea.
 *
 * Evidencia: RECON-CERRAMIENTOS §4 ter y comparativa 01/11, casos 1–4.
 * La serie se escribe con su nombre de ventas y el compacto con su recogedor,
 * como el 260516 de la 0017 (27/12/2026); sin nombre, va el código. Mosquitera
 * y compacto van en la misma línea, en ese orden, y el tapajuntas del conjunto
 * es un bloque con su nombre solo (260518). El orden cuando la composición no es
 * una cadena sigue el array de módulos; eso es hipótesis hasta verlo en Productor.
 */
import type { ConfiguracionCerramiento, ModuloCerramiento } from './cerramiento.ts'
import { plantillaDiseno } from './diseno.ts'
import { formatoMedida } from './formato-medida.ts'
import { recogedorDescrito } from './opciones-compacto.ts'

export interface DatosDescripcionGrupo {
  /** Clave: código recortado en mayúsculas. Valor: texto del catálogo, sin transformar. */
  readonly estructuras: ReadonlyMap<string, string>
  readonly acabados: ReadonlyMap<string, string>
  readonly articulos: ReadonlyMap<string, string>
  /** Nombre de ventas de cada serie. */
  readonly series: ReadonlyMap<string, string>
  readonly serieCodigo: string | null
  readonly vidrioCodigo: string | null
  readonly acabadoCodigo: string | null
}

function clave(codigo: string | null | undefined): string | null {
  const texto = codigo?.trim()
  return texto ? texto.toUpperCase() : null
}

function resuelto(mapa: ReadonlyMap<string, string>, codigo: string | null | undefined): string | null {
  const id = clave(codigo)
  if (!id) return null
  const texto = mapa.get(id)?.trim()
  return texto || null
}

function descripcionElemento(modulo: ModuloCerramiento, datos: DatosDescripcionGrupo): string {
  const codigo = modulo.invisible ? '0' : modulo.estructuraCodigo
  return resuelto(datos.estructuras, codigo) ?? plantillaDiseno(codigo)?.descripcion ?? codigo.trim()
}

function serieDe(modulo: ModuloCerramiento, datos: DatosDescripcionGrupo): string | null {
  const propio = modulo.materiales?.serieCodigo?.trim()
  if (propio) return propio
  return datos.serieCodigo?.trim() || null
}

function vidrioDe(modulo: ModuloCerramiento, datos: DatosDescripcionGrupo): string | null {
  const codigo = modulo.materiales?.vidrioCodigo?.trim() || datos.vidrioCodigo?.trim() || null
  if (!codigo) return null
  return resuelto(datos.articulos, codigo)
}

function mosquiteraDe(modulo: ModuloCerramiento, datos: DatosDescripcionGrupo): string | null {
  return modulo.mosquitera ? resuelto(datos.estructuras, modulo.mosquitera.estructuraCodigo) : null
}

function compactoDe(modulo: ModuloCerramiento, datos: DatosDescripcionGrupo): string | null {
  if (!modulo.compacto) return null
  const compacto = resuelto(datos.estructuras, modulo.compacto.estructuraCodigo)
  const recogedor = recogedorDescrito(modulo.compacto.estructuraCodigo, modulo.compacto.opciones)
  return compacto && recogedor ? `${compacto} ; Accionamiento: ${recogedor}` : compacto
}

function bloque(modulo: ModuloCerramiento, datos: DatosDescripcionGrupo): string {
  const lineas = [
    `${descripcionElemento(modulo, datos)} DE MEDIDAS : ${formatoMedida(modulo.anchoMm)} x ${formatoMedida(modulo.altoMm - (modulo.tuboSuperior ? 60 : 0))}`,
  ]
  const color = resuelto(datos.acabados, modulo.materiales?.acabadoCodigo?.trim() || datos.acabadoCodigo)
  if (color) lineas.push(`EN COLOR ${color}`)
  const serie = serieDe(modulo, datos)
  if (serie) lineas.push(resuelto(datos.series, serie) ?? serie)
  const vidrio = vidrioDe(modulo, datos)
  if (vidrio) lineas.push(vidrio)
  const complementos = [mosquiteraDe(modulo, datos), compactoDe(modulo, datos)].filter(Boolean)
  if (complementos.length) lineas.push(complementos.join(' ; '))
  if (modulo.tuboSuperior) lineas.push('TUBO CUADRADO 60 X 60 Superior')
  if (modulo.tapajuntas) {
    const tapajuntas = resuelto(datos.estructuras, modulo.tapajuntas.estructuraCodigo)
    if (tapajuntas) lineas.push(tapajuntas)
  }
  return lineas.join('\n')
}

export function descripcionGrupo(
  configuracion: ConfiguracionCerramiento,
  datos: DatosDescripcionGrupo,
): string {
  const bloques = configuracion.modulos.map((modulo) => bloque(modulo, datos))
  const conjunto = resuelto(datos.estructuras, configuracion.tapajuntas?.estructuraCodigo)
  if (conjunto) bloques.push(conjunto)
  return bloques.join('\n\n')
}
