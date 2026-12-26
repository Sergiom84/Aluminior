import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import {
  anclajeLateral, asignarCargosModulo, crearConfiguracionCerramiento, insertarModuloEnAnclaje, moduloDesdePlantilla, plantillaDiseno,
  type CargoModulo, type ConfiguracionCerramiento,
} from '@aluminior/core/estructuras'

vi.mock('../../../_lib/consultar-cargo-action.ts', () => ({ consultarCargo: vi.fn(), consultarPrecioSuelto: vi.fn() }))

const { PanelCargos } = await import('./panel-cargos.tsx')
const { BarraDisenador } = await import('./barra-disenador.tsx')

const guia: CargoModulo = { articuloCodigo: 'GM653', descripcion: 'GUIA', tipoMetraje: 'ML', acabadoCodigo: 'L', cantidad: '2',
  anchoMm: '', largoMm: '1550', precio: '11.17', respetarPrecio: false }
const varios: CargoModulo = { ...guia, articuloCodigo: 'VARIOS', tipoMetraje: 'UD', cantidad: '1', largoMm: '', precio: '50', respetarPrecio: true }
const una = crearConfiguracionCerramiento(plantillaDiseno('C2')!)
const dos = insertarModuloEnAnclaje(una, moduloDesdePlantilla(plantillaDiseno('C2')!), anclajeLateral(una)!)
const pintar = (c: ConfiguracionCerramiento, i = 0) => renderToStaticMarkup(<PanelCargos presupuestoId="p" configuracion={c}
  modulo={c.modulos[i]!} acabados={[{ codigo: 'L', descripcion: 'BLANCO' }]} onEditar={vi.fn()} onCompletar={vi.fn()} />)
  .replace(/\s/g, ' ')

describe('Cargos Adic. de un elemento', () => {
  it('una ventana: metraje, total del cargo y Total Cargos, sin total del conjunto', () => {
    const html = pintar(asignarCargosModulo(una, 'modulo-1', [guia]))
    expect(html).toContain('Cargos Adic. · 0 · C2')
    expect(html).toContain('3,100 m')
    expect(html.match(/34,63 €/g)).toHaveLength(2)
    expect(html).not.toContain('del conjunto')
  })
  it('un conjunto: cada elemento enseña los suyos y el total de todos', () => {
    const c = asignarCargosModulo(asignarCargosModulo(dos, dos.modulos[0]!.id, [guia]), dos.modulos[1]!.id, [varios])
    const html = pintar(c, 1)
    expect(html).toContain('VARIOS')
    expect(html).not.toContain('GM653')
    expect(html).toMatch(/Total Cargos<\/dt><dd class="cifra"><strong>50,00 €/)
    expect(html).toMatch(/Total Cargos del conjunto<\/dt> *<dd class="cifra"><strong>84,63 €/)
  })
  it('un cargo sin precio deja los totales sin valorar, no a cero', () => {
    const html = pintar(asignarCargosModulo(una, 'modulo-1', [guia, { ...varios, precio: '', respetarPrecio: false }]))
    expect(html).toMatch(/Total Cargos<\/dt><dd class="cifra"><strong>sin valorar/)
  })
  it('el botón de la barra cuenta los cargos y solo se activa con elementos', () => {
    const barra = (elementos: number, cargos: number) => renderToStaticMarkup(<BarraDisenador elementos={elementos} cargos={cargos}
      vista="cargos" onVista={vi.fn()} medidas={{ anchoMm: 1, altoMm: 1 }} preparada={null} onColocarDerecha={null}
      onColocarDebajo={null} onDeshacer={null} onRehacer={null} />)
    expect(barra(1, 2)).toContain('<button type="button" aria-pressed="true">Cargos Adic. (2)</button>')
    expect(barra(0, 0)).toContain('disabled="">Cargos Adic.</button>')
  })
})
