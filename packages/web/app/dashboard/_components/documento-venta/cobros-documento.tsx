import { crearDb } from '@aluminior/db'
import { leerCobros, type DocumentoCobro } from '../../../../lib/facturacion/index.ts'
import { fechaLocalMadrid } from '../../presupuestos/_lib/fecha-local.ts'
import { CobrosACuenta } from './cobros-a-cuenta.tsx'

/** Cobros a cuenta de un presupuesto, pedido, albarán o factura; en la factura, además, su vencimiento. */
export async function CobrosDocumento({ documento }: { documento: DocumentoCobro }) {
  const datos = await leerCobros(crearDb(), documento)
  if (!datos.editable && !datos.cobros.length && !datos.vencimiento) return null
  return <CobrosACuenta documento={documento} fechaInicial={fechaLocalMadrid()} {...datos} />
}
