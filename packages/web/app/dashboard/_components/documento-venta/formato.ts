const eur = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', useGrouping: 'always' })

export const importe = (valor: string) => eur.format(Number(valor))
/** Sin `Date`: una fecha sin hora no depende de la zona horaria. */
export const fechaDocumento = (iso: string) => iso.split('-').reverse().join('/')
