/** Pedidos, albaranes y facturas de venta. Contrato: docs/paridad/CONTRATO-FACTURAS-2026-12-23.md */
export { crearPedido } from './crear-pedido.ts'
export { crearAlbaran, crearAlbaranDePedido } from './crear-albaran.ts'
export { emitirFactura } from './emitir-factura.ts'
export { documentoSiguiente } from './documento-siguiente.ts'
export { leerAlbaran, leerFactura, leerPedido, listarAlbaranes, listarFacturas, listarPedidos } from './leer.ts'
export type { ResultadoEmision } from './tipos.ts'
export { apuntarCobro, eliminarCobro, leerCobros } from './cobros.ts'
export type { DocumentoCobro, ResultadoCobro } from './cobros.ts'
