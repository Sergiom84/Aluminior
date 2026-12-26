/**
 * Valores del tipo de unión, sin dependencias: los usan las reglas de
 * `tipo-union.ts` y los módulos que crean uniones, de los que esas reglas dependen.
 */
export const TIPO_UNION_INTERIOR = 'INTERIOR'
export type TipoUnion = typeof TIPO_UNION_INTERIOR

/**
 * Tipo con el que nace una unión, como en Productor (ensayo T10 §9, visto con `U`).
 * Las ya guardadas sin tipo siguen siendo Exterior y no cambian.
 */
export const TIPO_UNION_NUEVA: TipoUnion = TIPO_UNION_INTERIOR
