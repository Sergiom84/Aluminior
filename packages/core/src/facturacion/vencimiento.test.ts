import { describe, expect, it } from 'vitest'
import { recibidoACuenta, vencimientoFactura } from './index.ts'

describe('vencimiento de factura', () => {
  // Total, cobros y vencimiento de facturas reales de 2026; sin datos de cliente.
  it.each([
    ['260001', '9844.77', ['4922.38'], '4922.39'],
    ['260011', '273.46', ['273.46'], '0.00'],
    ['260099', '1482.25', ['1225.01', '200.49'], '56.75'],
    ['260224', '3206.50', [], '3206.50'],
    ['260226', '2278.45', ['2278.46'], '-0.01'],
    ['260227', '740.63', ['370.32', '370.32'], '-0.01'],
  ])('%s', (_n, total, cobros, importe) => {
    expect(vencimientoFactura({ fecha: '2026-12-04', total }, cobros)).toEqual({ fecha: '2026-12-05', importe })
  })

  it('vence al día siguiente también en fin de año y con el cambio de hora', () => {
    const fecha = (iso: string) => vencimientoFactura({ fecha: iso, total: '1' }, []).fecha
    expect([fecha('2026-12-31'), fecha('2028-02-28'), fecha('2026-10-24')]).toEqual(['2027-01-01', '2028-02-29', '2026-10-25'])
  })

  it('sin apuntes no hay nada recibido', () => expect(recibidoACuenta([])).toBe('0.00'))
})
