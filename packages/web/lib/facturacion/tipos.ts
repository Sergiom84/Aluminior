import { schema, type crearDb } from '@aluminior/db'

export type Db = Pick<ReturnType<typeof crearDb>, 'transaction'>
/** Sólo transacción: el bloqueo de numeración se suelta al terminarla. */
export type Tx = Parameters<Parameters<Db['transaction']>[0]>[0]

export type ResultadoEmision =
  | { readonly ok: true; readonly id: string; readonly numero: number }
  | { readonly ok: false; readonly mensaje: string }

export const rechazo = (mensaje: string) => ({ ok: false as const, mensaje })

export const fechaVisible = (iso: string) => iso.split('-').reverse().join('/')

type Cliente = typeof schema.clientes.$inferSelect

/** Datos fiscales copiados en el documento: la ficha puede cambiar después. */
export const copiaCliente = (c: Cliente) => ({
  clienteCodigo: c.codigo, clienteNombre: c.nombre, clienteNif: c.nif, clienteDireccion: c.direccion,
  clienteCp: c.cp, clientePoblacion: c.poblacion, clienteProvincia: c.provincia, clientePais: c.pais,
})
