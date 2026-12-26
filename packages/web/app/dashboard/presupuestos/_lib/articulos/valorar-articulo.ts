import { and, eq } from 'drizzle-orm'
import { schema } from '@aluminior/db'
import { ARTICULO_MANO_OBRA_COMPACTO } from '@aluminior/core/despiece'
import {
  ESCALA_PVP_CATALOGO, metrajeSuperficie, multiplicarDecimal, normalizarAcabado, normalizarDecimal, resolverPorAcabado, sumarDecimal,
} from '@aluminior/core/precios'
import { leerPrecioTablaArticulo } from '../precios-tabla/index.ts'
import { esPorMedida, medidaAusente, precioPorMetraje } from './precio-por-metraje.ts'
import { leerReglasMetraje } from './regla-metraje.ts'
import { minutosElementoSuelto } from './elemento-suelto.ts'
import { acabadoTarifable, sinRegla, textoSinPrecio, textoSinRegla, type Falta } from './falta-precio.ts'
import type { ClienteEscritura as Db } from '../cliente-db.ts'

export interface FilaPrecioArticulo {
  acabadoCodigo: string
  precio: string
}

export type PrecioArticuloResuelto =
  | { precio: string; acabadoAplicado: string }
  | { precio: null; aviso: string }

/**
 * Resuelve el precio sin depender del orden de PostgreSQL.
 *
 * La clave contractual es (artículo, acabado, tarifa). Una fila `UNI` o `*`
 * declara que el precio no depende del acabado. Cualquier otra fila sólo se
 * puede usar cuando el operador ha elegido exactamente ese acabado.
 *
 * La DECISIÓN vive en `resolverPorAcabado` (core) desde T.73, no aquí: es el
 * mismo criterio que aplican el despiece, el acristalamiento y el vidrio, y
 * tenerlo escrito dos veces ya los hacía divergir en dos puntos. Uno, la cadena
 * vacía: aquí no contaba como genérica y en el criterio compartido sí, de modo
 * que un artículo con una única fila de acabado `''` se valoraba en una línea de
 * estructura y quedaba sin precio en una línea de artículo suelto. Dos, la
 * comparación: aquí los genéricos se comparaban en coma flotante con `Number()`,
 * que es justo lo que `decimal.ts` prohíbe para importes.
 *
 * Lo que sigue siendo de este módulo es la PRESENTACIÓN, que el criterio puro no
 * puede dar: el precio como el texto exacto de la fila —no normalizado a la
 * escala—, qué acabado acabó aplicándose, y cuál de los cuatro avisos ve el
 * operador.
 */
export function resolverPrecioArticulo(
  filas: readonly FilaPrecioArticulo[],
  acabadoSolicitado: string | null,
  tarifa: number,
): PrecioArticuloResuelto {
  const resolucion = resolverPorAcabado(
    filas.map((fila) => ({ acabadoCodigo: fila.acabadoCodigo, valor: fila.precio })),
    acabadoSolicitado,
    ESCALA_PVP_CATALOGO,
  )

  if (resolucion.estado === 'RESUELTO') {
    const ganadora = filaGanadora(filas, acabadoSolicitado)!
    return { precio: ganadora.precio, acabadoAplicado: ganadora.acabadoCodigo }
  }

  if (resolucion.estado === 'AMBIGUO') {
    // Sólo puede venir de los genéricos: la clave primaria de `articulos_pvp`
    // es (artículo, acabado, tarifa), así que un acabado exacto no se repite.
    return {
      precio: null,
      aviso: `Importe incompleto: la tarifa ${tarifa} contiene precios genéricos incompatibles para el artículo.`,
    }
  }

  if (!acabadoSolicitado && filas.length) {
    return {
      precio: null,
      aviso: 'Importe incompleto: elige un acabado con precio para este artículo.',
    }
  }

  return {
    precio: null,
    aviso: acabadoSolicitado
      ? `Importe incompleto: el artículo no tiene precio para el acabado ${acabadoSolicitado} en la tarifa ${tarifa}.`
      : `Importe incompleto: el artículo no tiene precio en la tarifa ${tarifa}.`,
  }
}

/**
 * La fila de la que sale el precio mostrado, una vez el criterio ya ha decidido
 * que hay uno. Repite la precedencia —exacto antes que genérico— porque el
 * criterio devuelve el importe, no su procedencia, y el operador necesita ver
 * qué acabado se le aplicó.
 *
 * Entre genéricos empatados gana `UNI` sobre `*`: el mismo precio con dos
 * nombres, y `UNI` es el canónico. Si no hubiera preferencia, el acabado
 * mostrado dependería del orden de las filas.
 */
function filaGanadora(
  filas: readonly FilaPrecioArticulo[],
  acabadoSolicitado: string | null,
): FilaPrecioArticulo | undefined {
  if (acabadoSolicitado !== null) {
    const exacto = normalizarAcabado(acabadoSolicitado)
    const exacta = exacto === 'UNI' ? undefined
      : filas.find((fila) => normalizarAcabado(fila.acabadoCodigo) === exacto)
    if (exacta) return exacta
  }
  const genericas = filas.filter((fila) => normalizarAcabado(fila.acabadoCodigo) === 'UNI')
  return genericas.find((fila) => fila.acabadoCodigo === 'UNI') ?? genericas[0]
}

export type ValoracionArticulo =
  | { ok: false; error: string }
  | {
      ok: true
      descripcion: string
      precioUnitario: string | null
      aviso: string | null
      acabadoAplicado: string | null
      /** Mosquitera o persiana suelta: su precio lleva la comisión del presupuesto. */
      conComision?: true
      /** Presente solo si no hay precio: qué falta y si un PVP lo resuelve. */
      falta?: Falta
    }

/** Lee todas las candidatas de la tarifa y delega la decisión a una regla pura. */
export async function valorarArticulo(
  db: Db,
  entrada: {
    codigo: string; tarifa: number; acabadoCodigo: string | null
    anchoMm?: number | null; altoMm?: number | null
  },
): Promise<ValoracionArticulo> {
  const [articulo] = await db.select({
    descripcion: schema.articulos.descripcion,
    tipoMetraje: schema.articulos.tipoMetraje,
    familiaCodigo: schema.articulos.familiaCodigo,
    metrajeMinimo: schema.articulos.metrajeMinimo,
    metrajeMultiploAncho: schema.articulos.metrajeMultiploAncho,
    metrajeMultiploLargo: schema.articulos.metrajeMultiploLargo,
  })
    .from(schema.articulos)
    .where(eq(schema.articulos.codigo, entrada.codigo))
    .limit(1)

  if (!articulo) return { ok: false, error: 'Artículo no encontrado' }

  // `Cdad.` son unidades del documento: un precio por metro o m² nunca se cobra como si fuera por UD.
  // Las persianas sueltas contrastadas usan los múltiplos y el mínimo de su ficha, como las mosquiteras.
  const minutosMontaje = articulo.tipoMetraje === 'M2' ? minutosElementoSuelto(entrada.codigo, articulo.familiaCodigo) : null
  const superficieAdmitida = minutosMontaje !== null
  const porMedida = esPorMedida(articulo.tipoMetraje) ? articulo.tipoMetraje : null
  // Una persiana sin contrastar lleva un montaje que no se conoce: valorarla solo por m² la abarataría.
  const persianaSinContrastar = porMedida === 'M2' && articulo.familiaCodigo === '052' && !superficieAdmitida
  const ausente = porMedida && medidaAusente(porMedida, entrada.anchoMm, entrada.altoMm)
  if (porMedida && (ausente || persianaSinContrastar)) {
    return {
      ok: true,
      descripcion: articulo.descripcion,
      precioUnitario: null,
      aviso: ausente
        ? `Importe incompleto: el artículo ${porMedida} necesita medidas para calcular el metraje (${ausente}).`
        : `Importe incompleto: la valoración del artículo ${porMedida} por metraje no está disponible.`,
      acabadoAplicado: null,
      falta: sinRegla(ausente ?? textoSinRegla(porMedida)),
    }
  }

  const tabla = await leerPrecioTablaArticulo(db, {
    articuloCodigo: entrada.codigo,
    acabadoCodigo: entrada.acabadoCodigo ?? '',
    tarifa: entrada.tarifa,
    anchoMm: entrada.anchoMm ?? null,
    largoMm: entrada.altoMm ?? null,
  })
  // Sólo una marca explícita false autoriza la tarifa plana. Ni una tabla sin
  // fila ni una configuración desconocida deben cobrar el PVP ordinario.
  if (tabla.precioEnTabla !== false) {
    const resultado = tabla.resultado
    const compatible = articulo.tipoMetraje === 'UD' && resultado.completo
    return {
      ok: true,
      descripcion: articulo.descripcion,
      precioUnitario: compatible ? normalizarDecimal(String(resultado.precio), ESCALA_PVP_CATALOGO) : null,
      aviso: compatible ? null : `Importe incompleto: ${articulo.tipoMetraje === 'UD'
        ? resultado.motivo : 'la unidad de medida del artículo no admite esta valoración por tabla'}.`,
      acabadoAplicado: compatible ? entrada.acabadoCodigo : null,
      ...(compatible ? {} : { falta: sinRegla('sin precio en su tabla de medidas') }),
    }
  }

  const filas = await db.select({
    acabadoCodigo: schema.articulosPvp.acabadoCodigo,
    precio: schema.articulosPvp.precio,
  })
    .from(schema.articulosPvp)
    .where(and(
      eq(schema.articulosPvp.articuloCodigo, entrada.codigo),
      eq(schema.articulosPvp.tarifa, entrada.tarifa),
    ))

  const resuelta = resolverPrecioArticulo(filas, entrada.acabadoCodigo, entrada.tarifa)
  const medido = porMedida && !superficieAdmitida ? precioPorMetraje({ tipoMetraje: porMedida, anchoMm: entrada.anchoMm ?? null,
    altoMm: entrada.altoMm ?? null, pvp: resuelta.precio }, (await leerReglasMetraje(db, [entrada.codigo])).get(entrada.codigo)!) : null
  if (medido?.metraje === null) return { ok: true, descripcion: articulo.descripcion, precioUnitario: null,
    aviso: `Importe incompleto: ${medido.motivo}.`, acabadoAplicado: null, falta: sinRegla(medido.motivo) }
  const metraje = medido ? medido.metraje : superficieAdmitida ? metrajeSuperficie(entrada.anchoMm!, entrada.altoMm!, {
    multiploAnchoCm: Number(articulo.metrajeMultiploAncho ?? 0),
    multiploLargoCm: Number(articulo.metrajeMultiploLargo ?? 0),
    minimo: articulo.metrajeMinimo,
  }) : '1'
  if (resuelta.precio === null) {
    const acabado = acabadoTarifable(filas, entrada.acabadoCodigo)
    return {
      ok: true,
      descripcion: articulo.descripcion,
      precioUnitario: null,
      aviso: resuelta.aviso,
      acabadoAplicado: null,
      falta: acabado === null ? sinRegla('sin un precio único para su acabado') : {
        motivo: textoSinPrecio(acabado), tarifable: true,
        pieza: { articulo: entrada.codigo, descripcion: articulo.descripcion, acabado, tipoMetraje: articulo.tipoMetraje, metraje } },
    }
  }
  if (superficieAdmitida) {
    const material = multiplicarDecimal(metraje, resuelta.precio, 2)
    const montaje = minutosMontaje ? await importeMontaje(db, minutosMontaje, entrada.tarifa) : '0'
    return {
      ok: true,
      descripcion: articulo.descripcion,
      precioUnitario: montaje === null ? null : normalizarDecimal(sumarDecimal(material, montaje, 2), ESCALA_PVP_CATALOGO),
      aviso: montaje === null
        ? `Importe incompleto: la mano de obra ${ARTICULO_MANO_OBRA_COMPACTO} no tiene precio en la tarifa ${entrada.tarifa}.` : null,
      acabadoAplicado: montaje === null ? null : resuelta.acabadoAplicado,
      conComision: true,
      ...(montaje === null ? { falta: sinRegla('sin precio de montaje') } : {}),
    }
  }
  return {
    ok: true,
    descripcion: articulo.descripcion,
    precioUnitario: medido ? medido.precio : resuelta.precio,
    aviso: null,
    acabadoAplicado: resuelta.acabadoAplicado,
  }
}

/** Importe de los minutos de montaje de la persiana suelta; null si la tarifa no los valora. */
async function importeMontaje(db: Db, minutos: number, tarifa: number): Promise<string | null> {
  const filas = await db.select({ acabadoCodigo: schema.articulosPvp.acabadoCodigo, precio: schema.articulosPvp.precio })
    .from(schema.articulosPvp).where(and(
      eq(schema.articulosPvp.articuloCodigo, ARTICULO_MANO_OBRA_COMPACTO), eq(schema.articulosPvp.tarifa, tarifa)))
  const { precio } = resolverPrecioArticulo(filas, null, tarifa)
  return precio === null ? null : multiplicarDecimal(String(minutos), precio, 2)
}
