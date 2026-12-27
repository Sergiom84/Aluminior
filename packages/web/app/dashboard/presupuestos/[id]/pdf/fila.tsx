import React from 'react'
import { Text, View } from '@react-pdf/renderer'
import { DibujoCerramientoPdf } from './dibujo-cerramiento'
import { styles } from './estilos'
import { eur, fmtMedidas, fmtNumero } from './formato'
import type { LineaPdf } from './tipos'
import { TextoPdf } from './texto'
import { avisosLegibles } from '../_components/avisos-legibles.ts'

/** La descripción puede cruzar página; dibujo y sus dos conceptos de MO permanecen identificados. */
export function FilaPdf({ l }: { l: LineaPdf }) {
  return <View>
    <View style={styles.row} minPresenceAhead={24}>
      <Text style={[styles.td, styles.cNum]}>{l.orden}</Text>
      <View style={styles.cDesc}>
        <TextoPdf style={styles.td} orphans={2} widows={2}>
          {l.tipo === 'ESTRUCTURA' ? '[EST] ' : ''}{l.descripcion}
        </TextoPdf>
        {l.tipo === 'ARTICULO' && <TextoPdf style={[styles.td, { fontSize: 8 }]}>
          Acabado: {l.acabadoArticuloCodigo ?? '—'}
        </TextoPdf>}
        {avisosLegibles(l.avisoValoracion).length > 0 && <TextoPdf style={[styles.td, styles.aviso]}>
          {l.cerramiento
            ? (l.valoracionCompleta ? 'Pendiente de revisión técnica.' : 'Valoración pendiente.')
            : l.avisoValoracion}
        </TextoPdf>}
      </View>
      <TextoPdf style={[styles.td, styles.cUbi]}>{l.referencia ?? '—'}</TextoPdf>
      <Text style={[styles.td, styles.cMed]}>
        {l.anchoMm !== null && l.altoMm !== null ? fmtMedidas(l.anchoMm, l.altoMm) : '—'}
      </Text>
      <Text style={[styles.td, styles.cCant]}>{fmtNumero(l.cantidad)}</Text>
      <View style={styles.cPrecio}>
        <Text style={styles.td}>{l.valoracionCompleta && l.precioUnitario !== null
          ? eur.format(Number(l.precioUnitario)) : 'Sin valorar'}</Text>
        {l.cerramiento?.estadoSnapshot === 'con-snapshot' &&
          <Text style={{ fontSize: 6.5, textAlign: 'right' }}>Material / ud.</Text>}
      </View>
      <Text style={[styles.td, styles.cImporte]}>
        {l.valoracionCompleta && l.total !== null ? eur.format(Number(l.total)) : 'Sin valorar'}
      </Text>
    </View>
    {l.cerramiento && <View style={{ paddingVertical: 6 }} wrap={false}>
      <Text style={{ fontSize: 7, marginBottom: 3 }}>Línea {l.orden}</Text>
      <DibujoCerramientoPdf configuracion={l.cerramiento.configuracion} />
      {l.cerramiento.manoObra.map(m => <Text key={m.concepto} style={{ fontSize: 8, marginTop: 3 }}>
        {m.concepto === 'COLOCACION' ? 'Colocación' : 'Fabricación'} {m.horas === null ? '—' : fmtNumero(m.horas)} h
        {l.cerramiento?.estadoSnapshot === 'con-snapshot' ? ' total línea: ' : ': '}
        {m.valoracionCompleta && m.importe !== null ? eur.format(Number(m.importe)) : 'Sin valorar'}
      </Text>)}
    </View>}
  </View>
}
