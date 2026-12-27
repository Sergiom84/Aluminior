import React from 'react'
import { renderToBuffer, type DocumentProps } from '@react-pdf/renderer'
import { describe, expect, it } from 'vitest'
import { PresupuestoPDF } from './documento.tsx'
import type { DatosPresupuestoPdf, LineaPdf } from './tipos.ts'

interface Nodo { type: string; lines?: { string: string }[]; children?: Nodo[] }

const linea = (orden: number): LineaPdf => ({
  id: `fila-${orden}`, orden, tipo: 'CERRAMIENTO', descripcion: ['VENTANA QA', 'EN COLOR QA', 'SERIE QA', 'VIDRIO QA'].join('\n'),
  referencia: null, anchoMm: 1200, altoMm: 1100, cantidad: '3', precioUnitario: '306.55', total: '919.65',
  valoracionCompleta: true, avisoValoracion: null, acabadoArticuloCodigo: null,
  cerramiento: { estadoSnapshot: 'con-snapshot', manoObra: [
    { concepto: 'FABRICACION', horas: '2', importe: '60.00', valoracionCompleta: true },
    { concepto: 'COLOCACION', horas: '1.5', importe: '45.00', valoracionCompleta: true },
  ], configuracion: { version: 1, modulos: [{ id: 'm', estructuraCodigo: 'C2', anchoMm: 1200, altoMm: 1100 }], uniones: [] } },
})

/** Texto de cada página. */
async function paginas(lineas: LineaPdf[]) {
  const datos: DatosPresupuestoPdf = {
    id: 'fila', serie: 'QA', numero: 1, revision: 0, fecha: '2026-12-27', estado: 'PENDIENTE', destinatario: 'QA',
    obra: null, formaPago: null, observaciones: null, tarifa: 1, tipoIva: 21,
    baseImponible: 0, cuotaIva: 0, total: 0, incompleto: false, lineas,
  }
  let raiz: Nodo | undefined
  await renderToBuffer(React.cloneElement(PresupuestoPDF({ datos }), {
    onRender: (r: unknown) => { raiz = (r as { _INTERNAL__LAYOUT__DATA_: Nodo })._INTERNAL__LAYOUT__DATA_ },
  } as DocumentProps))
  expect(raiz?.children?.length).toBeGreaterThan(0)
  return raiz!.children!.map(pagina => {
    const salida: string[] = []
    const visitar = (n: Nodo) => {
      if (n.type === 'TEXT') salida.push(n.lines?.map(l => l.string).join(' ') ?? '')
      for (const h of n.children ?? []) visitar(h)
    }
    visitar(pagina)
    return salida
  })
}

describe('línea de cerramiento en el PDF', () => {
  it('las horas y su importe son por unidad, y el precio no se rotula como solo material', async () => {
    const t = (await paginas([linea(1)])).flat()
    expect(t.some(x => x.includes('Fabricación 2 h / ud.:'))).toBe(true)
    expect(t.some(x => x.includes('Colocación 1,5 h / ud.:'))).toBe(true)
    expect(t.some(x => x.includes('total línea'))).toBe(false)
    expect(t).not.toContain('Material / ud.')
  })

  it('una línea de descripción corta no se parte entre dos páginas', async () => {
    const lineas = Array.from({ length: 9 }, (_, i) => linea(i + 1))
    const hojas = await paginas(lineas)
    expect(hojas.length).toBeGreaterThan(1)
    const paginaDe = (patron: RegExp) => hojas.flatMap((t, i) => t.filter(x => patron.test(x)).map(() => i))
    expect(paginaDe(/VENTANA QA/)).toEqual(paginaDe(/^Línea \d+$/))
  })
})
