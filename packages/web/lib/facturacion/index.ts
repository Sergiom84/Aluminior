/** Albaranes y facturas de venta. Contrato: docs/paridad/CONTRATO-FACTURAS-2026-12-23.md */
export { crearAlbaran } from './crear-albaran.ts'
export { emitirFactura } from './emitir-factura.ts'
export { albaranDePresupuesto, leerAlbaran, leerFactura, listarAlbaranes, listarFacturas } from './leer.ts'
export type { ResultadoEmision } from './tipos.ts'
export { apuntarCobro, eliminarCobro, leerCobros } from './cobros.ts'
export type { DocumentoCobro, ResultadoCobro } from './cobros.ts'
