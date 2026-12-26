import { describe, expect, it } from 'vitest'
import { calcularImportes, notaPedido, notaPresupuesto, prepararCopiaPresupuesto, referenciaDocumento, siguienteNumero } from './index.ts'

describe('importes de albarán y factura', () => {
  // Bases, cuotas y totales de facturas reales de 2026; sin datos de cliente.
  it.each([
    ['260224', ['2340', '220', '90'], '2650.00', '556.50', '3206.50'],
    ['260227', ['462.09', '150'], '612.09', '128.54', '740.63'],
    ['260228', ['1409.67', '452.29', '441.10'], '2303.06', '483.64', '2786.70'],
    ['260229', ['2113.10'], '2113.10', '443.75', '2556.85'],
    ['260230', ['512.31', '180'], '692.31', '145.39', '837.70'],
    ['260231', ['4675.40'], '4675.40', '981.83', '5657.23'],
    ['260233', ['140'], '140.00', '29.40', '169.40'],
  ])('%s', (_n, totales, base, iva, total) => {
    expect(calcularImportes(['0', ...totales], '0', '21'))
      .toMatchObject({ baseImponible: base, cuotaIva: iva, total })
  })

  it('redondea el descuento antes de calcular la base', () => {
    expect(calcularImportes(['1798.18'], '15', '21')).toMatchObject({
      subtotal: '1798.18', descuentoImporte: '269.73', baseImponible: '1528.45', cuotaIva: '320.97', total: '1849.42' })
  })
})

describe('copia del presupuesto', () => {
  const origen = { estado: 'PENDIENTE', descuento: '0', tipoIva: '21', baseImponible: '140.00', cuotaIva: '29.40',
    total: '169.40', descuentoPp: '0.00', recargoEquivalencia: null, retencion: null }
  const linea = { orden: 1, valoracionCompleta: true, precioUnitario: '140.0000', total: '140.00' }

  it('acepta un presupuesto valorado que cuadra', () => {
    expect(prepararCopiaPresupuesto(origen, [linea])).toMatchObject({ ok: true, importes: { total: '169.40' } })
  })

  it.each([
    ['valoración incompleta', { ...linea, valoracionCompleta: false }],
    ['sin precio', { ...linea, precioUnitario: null }],
    ['sin total', { ...linea, total: null }],
  ])('una línea %s impide la copia', (_caso, mala) => {
    expect(prepararCopiaPresupuesto(origen, [linea, { ...mala, orden: 2 }]))
      .toEqual({ ok: false, mensaje: 'Hay líneas sin valorar: 2' })
  })

  it.each([
    [{ estado: 'ANULADO' }, 'ANULADO'], [{ descuentoPp: '2.00' }, 'pronto pago'],
    [{ recargoEquivalencia: '5.20' }, 'recargo'], [{ retencion: '15.00' }, 'retención'],
    [{ total: '169.41' }, 'no cuadran'],
  ])('rechaza %o', (cambio, texto) => {
    const r = prepararCopiaPresupuesto({ ...origen, ...cambio }, [linea])
    expect(r.ok ? '' : r.mensaje).toContain(texto)
  })

  it('el rechazo nombra el documento de destino', () => {
    expect(prepararCopiaPresupuesto({ ...origen, estado: 'ANULADO' }, [linea], 'pedido'))
      .toEqual({ ok: false, mensaje: 'Un presupuesto ANULADO no puede pasar a pedido' })
  })

  it('rechaza un presupuesto sin líneas', () => {
    expect(prepararCopiaPresupuesto(origen, []).ok).toBe(false)
  })
})

describe('numeración y textos', () => {
  it('empieza en 0001, sigue sin saltos y se agota en 9999', () => {
    expect(siguienteNumero('2026-12-03', null)).toBe(260001)
    expect(siguienteNumero('2026-12-03', 260233)).toBe(260234)
    expect(siguienteNumero('2026-12-03', 269998)).toBe(269999)
    expect(siguienteNumero('2026-12-03', 269999)).toBeNull()
  })
  it('antepone la serie salvo en la A', () => {
    expect(referenciaDocumento('A', 260001)).toBe('260001')
    expect(referenciaDocumento('B', 260001)).toBe('B260001')
  })
  it('escribe la nota de origen como Productor', () => {
    expect(notaPresupuesto({ numero: 260632, revision: 0, fecha: '2026-11-26', obra: 'OBRA' }))
      .toBe('Presupuesto Nº 260632 Rev. 0  Fecha: 26/11/2026   Ref/Obra: OBRA')
    expect(notaPedido({ numero: 260001, fecha: '2026-12-03', obra: 'OBRA' }))
      .toBe('Pedido Nº 260001  Fecha: 03/12/2026   Ref/Obra: OBRA')
    expect(notaPedido({ numero: 260001, fecha: '2026-12-03', obra: null }))
      .toBe('Pedido Nº 260001  Fecha: 03/12/2026   Ref/Obra:')
  })
})
