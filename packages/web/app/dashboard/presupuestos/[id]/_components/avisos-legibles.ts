/**
 * Pasa el aviso guardado de una línea (texto técnico del motor) a frases para el
 * operador. Se traduce al mostrar: lo guardado y el registro no cambian, y las
 * líneas anteriores también se leen bien. Un texto desconocido se muestra tal cual.
 */
import type { ConfiguracionCerramiento } from '@aluminior/core/estructuras'
import { entradasCerramiento } from './disenador/lista-elementos.tsx'

/** Avisos guardados antes del 27/12/2026 que ya no se enseñan: V1000 no es un artículo. */
const CALLADOS = /^junta V1000 sin artículo en catálogo/

const TRADUCCIONES: readonly [RegExp, (...grupos: string[]) => string][] = [
  [/^junta (.+) sin artículo en catálogo: se omite como en Productor$/,
    codigo => `El precio no incluye la junta ${codigo}: no está en el catálogo.`],
  [/^vidrio de ([\d.,]+) mm sin fila de acristalamiento: se omiten junquillo y juntas como en Productor$/,
    mm => `El precio no incluye junquillo ni juntas: el catálogo no los tiene para un vidrio de ${mm.replace('.', ',')} mm en esta serie.`],
  [/^vidrio de ([\d.,]+) mm no cabe en la serie: la hoja se valora a 0 € como en Productor$/,
    mm => `El vidrio de ${mm.replace('.', ',')} mm no cabe en la hoja de esta serie: el precio no incluye los perfiles de la hoja.`],
  [/^vidrio de ([\d.,]+) mm no cabe en la serie$/,
    mm => `El vidrio de ${mm.replace('.', ',')} mm no cabe en esta serie.`],
  [/^sin PVP en su acabado, valorado a 0 € como en Productor: (.+)$/,
    piezas => `Sin tarifa en su acabado, sumado a 0 €: ${piezas}.`],
  [/^precio puesto a mano: (.+)$/, piezas => `Precio puesto a mano: ${piezas}.`],
  [/^tipo de hoja (.+) leído por nombre, sin caso contrastado$/,
    tipo => `Revisa el precio: el tipo de hoja ${tipo} no está contrastado.`],
]

function frase(parte: string): string {
  const limpia = parte.trim()
  for (const [patron, escribir] of TRADUCCIONES) {
    const m = patron.exec(limpia)
    if (m) return escribir(...m.slice(1))
  }
  const texto = limpia.charAt(0).toUpperCase() + limpia.slice(1)
  return /[.!?]$/.test(texto) ? texto : `${texto}.`
}

/** Trocea el detalle de un origen; lo que va tras el punto del motor es de toda la línea. */
function trocear(detalle: string): { propias: string[]; generales: string[] } {
  const m = /^(Valorado con avisos|Importe incompleto): ([\s\S]*?)\.(?:; ([\s\S]*))?$/.exec(detalle)
  if (!m) return { propias: [frase(detalle)], generales: [] }
  return {
    propias: m[1] === 'Importe incompleto' ? [`Sin importe: ${m[2]}.`] : m[2].split('; ').filter(p => !CALLADOS.test(p.trim())).map(frase),
    generales: m[3] ? m[3].split('; ').map(frase) : [],
  }
}

/** Con la configuración nombra los elementos afectados, salvo que lo estén todos los de su clase. */
export function avisosLegibles(texto: string | null | undefined, configuracion?: ConfiguracionCerramiento | null): string[] {
  if (!texto) return []
  const entradas = configuracion ? entradasCerramiento(configuracion) : []
  const porFrase = new Map<string, Set<string>>()
  const anotar = (mensaje: string, ids: readonly string[]) => {
    const previos = porFrase.get(mensaje) ?? new Set<string>()
    ids.forEach(id => previos.add(id))
    porFrase.set(mensaje, previos)
  }
  for (const tramo of texto.split(/; (?=(?:MODULO|UNION) )/)) {
    const origen = /^(?:MODULO|UNION) ([^:]+): ([\s\S]*)$/.exec(tramo)
    const { propias, generales } = trocear(origen ? origen[2] : tramo)
    propias.forEach(p => anotar(p, origen ? origen[1].split(', ') : []))
    generales.forEach(g => anotar(g, []))
  }
  return [...porFrase].map(([mensaje, ids]) => {
    const afectadas = entradas.filter(e => ids.has(e.id))
    const modulos = entradas.filter(e => e.tipo === 'modulo')
    if (!afectadas.length || modulos.every(e => ids.has(e.id))) return mensaje
    const nombres = afectadas.map(e => e.tipo === 'union' ? `Unión ${e.indice}`
      : `Elemento ${e.indice} · ${configuracion!.modulos.find(m => m.id === e.id)!.estructuraCodigo}`)
    const [inicial, segunda = ''] = mensaje
    // Un código (GM487) conserva su mayúscula.
    const resto = /[a-záéíóúñ ]/.test(segunda) ? inicial.toLowerCase() + mensaje.slice(1) : mensaje
    return `${nombres.join(', ')}: ${resto}`
  })
}
