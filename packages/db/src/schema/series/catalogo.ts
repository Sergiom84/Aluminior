/**
 * Series de perfiles y su sistema de resolución de genéricos.
 *
 * La plantilla de despiece de una estructura referencia RANURAS genéricas
 * (`DisComponente`): marco vertical, hoja, travesaño… La serie es la que
 * traduce cada ranura a un perfil real con precio. Mecanismo descubierto y
 * validado contra 1.657 líneas de documentos reales (96,5% de coincidencia
 * exacta con lo que eligió el sistema original). Ver PLAN.md anexo J.
 *
 * Cadena de resolución:
 *   serie -> cadena de conjuntos (la serie misma + delegados transitivos)
 *         -> conjunto_resoluciones[componente] -> artículo real
 *
 * Variantes de acristalamiento: componentes con sufijo ".1" (cristal
 * sencillo) / ".2" (doble cristal). El histórico de la empresa usa doble
 * cristal en el 100% de los casos.
 */

import {
  boolean,
  index,
  pgTable,
  primaryKey,
  text
} from 'drizzle-orm/pg-core'

/**
 * Series configuradas en la empresa (57 en EMP0016).
 * Origen: ConfigSeries (columna Serie; la fila '*' es la configuración
 * por defecto y se excluye).
 */
export const series = pgTable('series', {
  codigo: text('codigo').primaryKey(),
  /** true si es una serie de PVC; false = aluminio. */
  esPvc: boolean('es_pvc').notNull().default(false),
})

/**
 * Conjuntos: agrupaciones de resolución. Cada serie ES un conjunto
 * (coincidencia 57/57), y además existen conjuntos auxiliares (herrajes por
 * tipo de apertura, subseries…) a los que la serie delega.
 * Origen: Conjuntos (columnas Codigo y CodSerie).
 */
export const conjuntos = pgTable('conjuntos', {
  codigo: text('codigo').primaryKey(),
  /** Serie a la que pertenece el conjunto, si consta. */
  serieCodigo: text('serie_codigo'),
  /**
   * Tabla de acristalamiento para las hojas (TAcristalamiento). Da el
   * junquillo y las juntas según el grosor del vidrio. Ver anexo M.
   */
  tablaHojas: text('tabla_hojas'),
  /** Ídem para los fijos (aún sin explotar). */
  tablaFijos: text('tabla_fijos'),
  /** Nombre por el que el operador conoce la serie (`DescripcionVentas`). */
  descripcionVentas: text('descripcion_ventas'),
}, (t) => ({
  serieIdx: index('conjuntos_serie_idx').on(t.serieCodigo),
}))

/**
 * Delegaciones entre conjuntos: el registro de un conjunto en el original
 * apunta a otros conjuntos mediante ~74 columnas (SubSerieDe, herr1HA,
 * herr2HA, TablaHojas…). La cadena de resolución de una serie es el cierre
 * transitivo de estas delegaciones.
 *
 * Se guarda el campo de origen para trazabilidad: los herr* dependen del
 * tipo de apertura, y los TablaHojas/TablaFijos apuntan a tablas de
 * acristalamiento (sin filas de resolución de perfiles; inofensivos en la
 * expansión).
 */
export const conjuntoDelegaciones = pgTable('conjunto_delegaciones', {
  conjuntoCodigo: text('conjunto_codigo').notNull(),
  delegadoCodigo: text('delegado_codigo').notNull(),
  /** Columna del original de la que sale la delegación: SubSerieDe, herr1HA… */
  campo: text('campo').notNull(),
}, (t) => ({
  pk: primaryKey({ columns: [t.conjuntoCodigo, t.delegadoCodigo, t.campo] }),
  conjuntoIdx: index('delegaciones_conjunto_idx').on(t.conjuntoCodigo),
}))

export const conjuntoResoluciones = pgTable('conjunto_resoluciones', {
  conjuntoCodigo: text('conjunto_codigo').notNull(),
  componente: text('componente').notNull(),
  /** Familia del componente en el original (001 perfiles, 050 vidrios…). */
  familia: text('familia').notNull().default(''),
  articuloCodigo: text('articulo_codigo').notNull(),
}, (t) => ({
  pk: primaryKey({ columns: [t.conjuntoCodigo, t.componente, t.familia] }),
  conjuntoIdx: index('resoluciones_conjunto_idx').on(t.conjuntoCodigo),
  articuloIdx: index('resoluciones_articulo_idx').on(t.articuloCodigo),
}))
