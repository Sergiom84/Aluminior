// `Intl.NumberFormat('es-ES')` no agrupa cuatro cifras (`1391,88`); Productor muestra `1.391,88`.
export const eur = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', useGrouping: 'always' })
