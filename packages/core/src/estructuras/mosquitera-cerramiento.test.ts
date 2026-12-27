import { describe, expect, it } from 'vitest'
import {
  accesoriosEfectivosModulo, asignarComplementosModulos, crearConfiguracionCerramiento, descripcionGrupo,
  esConfiguracionCerramiento, plantillaDiseno,
} from './index.ts'

const base = crearConfiguracionCerramiento(plantillaDiseno('1OI')!)
const id = base.modulos[0].id
const con = asignarComplementosModulos(base, [id], { mosquitera: { estructuraCodigo: 'PSM001' } })

describe('mosquitera montada en la ventana (familia 101)', () => {
  it('se guarda en el módulo, sobrevive al JSON y se puede quitar', () => {
    expect(con.modulos[0].mosquitera).toEqual({ estructuraCodigo: 'PSM001' })
    expect(esConfiguracionCerramiento(JSON.parse(JSON.stringify(con)))).toBe(true)
    expect(asignarComplementosModulos(con, [id], { mosquitera: null }).modulos[0]).not.toHaveProperty('mosquitera')
  })

  it('no se pierde al cambiar otro complemento', () => {
    const tapajuntas = { estructuraCodigo: 'GMT001' }
    expect(asignarComplementosModulos(con, [id], { tapajuntas }).modulos[0])
      .toMatchObject({ mosquitera: { estructuraCodigo: 'PSM001' }, tapajuntas })
  })

  it('llega al despiece con el acabado de la ventana, el del elemento o el propio', () => {
    const [modulo] = con.modulos
    const acabado = (m: typeof modulo) => accesoriosEfectivosModulo(m, { acabadoCodigo: 'L' }).map(a => [a.estructura, a.acabado])
    expect(acabado(modulo)).toEqual([['PSM001', 'L']])
    expect(acabado({ ...modulo, materiales: { acabadoCodigo: 'VS' } })).toEqual([['PSM001', 'VS']])
    expect(acabado({ ...modulo, mosquitera: { estructuraCodigo: 'PSM001', acabadoCodigo: 'B' } })).toEqual([['PSM001', 'B']])
    expect(accesoriosEfectivosModulo(base.modulos[0], { acabadoCodigo: 'L' })).toEqual([])
  })

  it('rechaza una mosquitera sin código y las versiones anteriores a v3', () => {
    const mal = { ...con, modulos: [{ ...con.modulos[0], mosquitera: { estructuraCodigo: ' ' } }] }
    expect(esConfiguracionCerramiento(mal)).toBe(false)
    expect(esConfiguracionCerramiento({ ...con, version: 2 })).toBe(false)
  })

  it('aparece en la descripción', () => {
    const texto = descripcionGrupo(con, { series: new Map(), serieCodigo: null, vidrioCodigo: null, acabadoCodigo: 'L', estructuras: new Map([['PSM001', '(PS) MOSQUITERA ENROLLABLE']]),
      articulos: new Map(), acabados: new Map() })
    expect(texto).toContain('(PS) MOSQUITERA ENROLLABLE')
  })
})
