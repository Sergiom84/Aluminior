import { describe, expect, it } from 'vitest'
import { calcularImportes } from './importes.ts'
import { importesAnticipo, motivoAnticipoIncompatible, textoAnticipo, totalLineaManual } from './anticipo.ts'

describe('factura del anticipo', () => {
  it('saca la base del cobro con IVA, como en la 260225', () => {
    expect(importesAnticipo('969.85', '21.00')).toMatchObject({
      subtotal: '801.53', baseImponible: '801.53', cuotaIva: '168.32', total: '969.85' })
  })

  it('queda a un céntimo del cobro cuando no hay base exacta, y al 0 % es el cobro', () => {
    expect(importesAnticipo('100.00', '21')).toMatchObject({ baseImponible: '82.64', total: '99.99' })
    expect(importesAnticipo('100.00', '0')).toMatchObject({ baseImponible: '100.00', total: '100.00' })
  })

  it('restado en la factura final da los importes de la 260232', () => {
    expect(calcularImportes(['1603.05', '99.00', '-801.53'], '0', '21')).toMatchObject({
      baseImponible: '900.52', cuotaIva: '189.11', total: '1089.63' })
  })

  it('escribe los dos textos de Productor, con obra o sin ella', () => {
    expect(textoAnticipo({ documento: 'Presupuesto', numero: 260632, fecha: '2026-11-26', obra: 'CRISTALES' }))
      .toBe('COBRO A CUENTA SEGÚN Presupuesto, Nº 260632,FECHA 26/11/2026, OBRA CRISTALES')
    expect(textoAnticipo({ documento: 'Factura de Venta', numero: 260225, fecha: '2026-12-03', obra: null }))
      .toBe('COBRO A CUENTA SEGÚN Factura de Venta, Nº 260225,FECHA 03/12/2026, OBRA')
  })

  it('calcula el total de la línea escrita a mano', () => {
    expect(totalLineaManual('3', '33.335')).toBe('100.01')
  })
})

describe('cuándo se puede restar el anticipo', () => {
  const anticipo = { numero: 260225, baseImponible: '801.53', tipoIva: '21.00', clienteCodigo: 'C1' }
  const destino = { descuentoPorc: '0.00', tipoIva: '21', baseImponible: '1603.05', clienteCodigo: 'C1' }
  const motivo = (cambios: Partial<typeof destino> | { clienteCodigo: null }, anticipos = [anticipo]) =>
    motivoAnticipoIncompatible(anticipos, { ...destino, ...cambios })

  it('admite el documento que cuadra, también sin cliente todavía', () => {
    expect(motivo({})).toBeNull()
    expect(motivo({ clienteCodigo: null })).toBeNull()
    expect(motivo({ baseImponible: '801.53' })).toBeNull()
  })

  it('rechaza descuento general, otro IVA, otro cliente o más anticipo que base', () => {
    expect(motivo({ descuentoPorc: '5' })).toBe('Con anticipo facturado no se admite descuento general')
    expect(motivo({ tipoIva: '10' })).toBe('El IVA no coincide con el de la factura de anticipo 260225')
    expect(motivo({ clienteCodigo: 'C2' })).toBe('La factura de anticipo 260225 es de otro cliente')
    expect(motivo({}, [anticipo, { ...anticipo, numero: 260226, baseImponible: '801.53' }]))
      .toBe('El anticipo supera la base imponible del documento')
  })

  it('sin anticipos no opina', () => {
    expect(motivo({ descuentoPorc: '5', tipoIva: '10' }, [])).toBeNull()
  })
})
