import { EditarCabecera } from './_components/editar-cabecera'
import { AtajosPresupuesto } from './_components/atajos-presupuesto.tsx'
import { resolverDestinatarioPresupuesto } from '../_lib/destinatario'
import { leerResultadoCerramiento } from '../_lib/cerramientos/resultado-persistido.ts'
import { notFound } from 'next/navigation'
import { asc, eq, inArray } from 'drizzle-orm'
import { crearDb, schema } from '@aluminior/db'
import { CATALOGO_SNAPSHOT, esConfiguracionCerramiento, ordenarPorUso } from '@aluminior/core/estructuras'
import { dividirDecimal, presupuestoIncompleto } from '@aluminior/core/precios'
import { Shell } from '../../_components/shell.tsx'
import { AnyadirLinea } from './_components/anyadir-linea.tsx'
import { AltaSinEdicionActiva, EdicionLineaActiva } from './_components/edicion-linea-activa.tsx'
import { LineaPresupuesto } from './_components/linea-presupuesto.tsx'
import type { DatosEdicionCerramiento } from './_components/editar-cerramiento.tsx'
import { PestanasFicha } from '../_components/pestanas-documento.tsx'
import { AccionesPagoGuardado } from './_components/acciones-pago-guardado.tsx'
import { EliminarPresupuestoBoton } from '../_components/eliminar-presupuesto-boton.tsx'
import { usuarioActual } from '../_lib/usuario-actual.ts'
import { leerPrecioHoraColocacion } from '../_lib/preferencias-usuario/preferencias.ts'
import { referenciaPresupuesto } from '../_lib/identidad-documento.ts'
import { asegurarCatalogoDiseno, leerEstructurasSinDibujo } from '../_lib/catalogo-diseno/index.ts'
import { leerUsosCatalogo } from '../_lib/catalogo-diseno/usos.ts'
import { CatalogoDiseno } from './_components/catalogo-diseno.tsx'
import { cargosEnPantalla } from '../_lib/cargos-adicionales/index.ts'
import { leerGastos } from '../_lib/gastos/index.ts'
import { PaginaGastos } from './_components/pagina-gastos.tsx'
import { PreferenciaMedidasPresupuesto } from './_components/disenador/preferencia-medidas.tsx'
import { documentoSiguiente } from '../../../../lib/facturacion/index.ts'
import { CobrosDocumento } from '../../_components/documento-venta/cobros-documento.tsx'
import { PasoSiguiente } from './_components/paso-siguiente.tsx'
import { leerCatalogoUniones } from '../../../../lib/catalogo-uniones/leer.ts'
import { codigosDibujables, leerCotasCatalogoDiseno } from '../_lib/estructuras/cotas-catalogo.ts'
import { listarGuiasCompacto } from '../_lib/estructuras/catalogo-despiece/guias-compacto.ts'
import { leerPendientesDocumento } from '../_lib/precios-manuales/index.ts'
import { PreciosPendientes } from './_components/precios-pendientes/precios-pendientes.tsx'
import { leerArticulosFaltantes } from '../_lib/articulos-faltantes/index.ts'
import { BannerArticulosFaltantes } from './_components/articulos-faltantes/articulos-faltantes.tsx'
import { leerFacturacion } from '../_lib/facturacion-presupuesto/index.ts'
import { AceptarPresupuesto } from './_components/aceptar-presupuesto.tsx'
import styles from './presupuesto-movil.module.css'
import { eur } from '../../../../lib/formato-importe.ts'
import { NombresSerie } from './_components/nombres-serie.tsx'
import { PreguntaSalida } from './_components/salio-bien/pregunta-salida.tsx'
import { EnlaceCerrar, EnlaceEmitir } from './_components/salio-bien/enlaces-salida.tsx'
import { tieneRespuesta } from '../_lib/respuesta-operador/respuestas.ts'
import { esPropio } from '../../_lib/propiedad/propiedad.ts'

export const dynamic = 'force-dynamic'

export default async function DetallePresupuesto({ params, searchParams }: {
  params: Promise<{ id: string }>; searchParams: Promise<{ pagina?: string }>
}) {
  const { id } = await params
  const pagina = (await searchParams).pagina === 'gastos' ? 'gastos' : 'presupuesto'
  const db = crearDb()
  const [presupuesto] = await db.select().from(schema.presupuestos)
    .where(eq(schema.presupuestos.id, id)).limit(1)
  if (!esPropio(presupuesto, await usuarioActual())) notFound()
  const plantillas = await asegurarCatalogoDiseno(db)
  const sinDibujo = await leerEstructurasSinDibujo(db)
  const catalogoUniones = (await leerCatalogoUniones()).uniones
  const cotasCatalogo = await leerCotasCatalogoDiseno(db, codigosDibujables(plantillas))
  const [cliente] = presupuesto.clienteCodigo
    ? await db.select({ nombre: schema.clientes.nombre }).from(schema.clientes)
        .where(eq(schema.clientes.codigo, presupuesto.clienteCodigo)).limit(1)
    : []
  const [potencial] = presupuesto.potencialCodigo
    ? await db.select({ nombre: schema.clientesPotenciales.nombre }).from(schema.clientesPotenciales)
      .where(eq(schema.clientesPotenciales.codigo, presupuesto.potencialCodigo)).limit(1) : []
  const lineas = await db.select().from(schema.lineas)
    .where(eq(schema.lineas.presupuestoId, id)).orderBy(asc(schema.lineas.orden))
  const series = await db.select({ codigo: schema.series.codigo, nombre: schema.conjuntos.descripcionVentas })
    .from(schema.series).leftJoin(schema.conjuntos, eq(schema.conjuntos.codigo, schema.series.codigo))
    .orderBy(asc(schema.series.codigo))
  const nombresSerie = Object.fromEntries(series.flatMap(s => s.nombre ? [[s.codigo, s.nombre]] : []))
  const acabados = await db.select({
    codigo: schema.acabados.codigo, descripcion: schema.acabados.descripcion,
  }).from(schema.acabados).orderBy(asc(schema.acabados.codigo))
  const usos = await leerUsosCatalogo(db)
  const mosquiteras = ordenarPorUso(await db.select({
    codigo: schema.estructuras.codigo, descripcion: schema.estructuras.descripcion,
  }).from(schema.estructuras).where(eq(schema.estructuras.familia, '101')), usos)
  const compactos = await db.select({
    codigo: schema.estructuras.codigo, descripcion: schema.estructuras.descripcion,
  }).from(schema.estructuras).where(eq(schema.estructuras.familia, '100')).orderBy(asc(schema.estructuras.codigo))
  const tapajuntas = await db.select({
    codigo: schema.estructuras.codigo, descripcion: schema.estructuras.descripcion,
  }).from(schema.estructuras).where(eq(schema.estructuras.familia, '102')).orderBy(asc(schema.estructuras.codigo))
  const guias = await listarGuiasCompacto(db, presupuesto.tarifa)
  const [tubo] = await db.select({ familia: schema.estructuras.familia }).from(schema.estructuras)
    .where(eq(schema.estructuras.codigo, 'GMTUB60X60'))
  const complementosCatalogo = { compactos, tapajuntas, mosquiteras, guias, tuboSuperior: tubo?.familia === '112' }
  const idsLineas = lineas.map((linea) => linea.id)
  const piezas = idsLineas.length
    ? await db.select().from(schema.lineasDespiece).where(inArray(schema.lineasDespiece.lineaId, idsLineas)) : []
  const cerramientos = idsLineas.length
    ? await db.select().from(schema.lineasCerramiento).where(inArray(schema.lineasCerramiento.lineaId, idsLineas)) : []
  const manoObra = idsLineas.length
    ? await db.select().from(schema.lineasManoObra).where(inArray(schema.lineasManoObra.lineaId, idsLineas)) : []

  const resultadosPorLinea = new Map(await Promise.all(cerramientos.map(async c =>
    [c.lineaId, await leerResultadoCerramiento(db, c.lineaId)] as const)))
  const pendientesPrecio = await leerPendientesDocumento(db, presupuesto, lineas, resultadosPorLinea)
  const cargosPorLinea = await cargosEnPantalla(db, idsLineas)
  const faltantes = await leerArticulosFaltantes(db, lineas, resultadosPorLinea)
  const piezasPorLinea = new Map<string, typeof piezas>()
  for (const pieza of piezas) {
    const lista = piezasPorLinea.get(pieza.lineaId) ?? []
    lista.push(pieza)
    piezasPorLinea.set(pieza.lineaId, lista)
  }
  const lineaPorId = new Map(lineas.map((linea) => [linea.id, linea]))
  const edicionPorLinea = new Map<string, DatosEdicionCerramiento>()
  for (const cerramiento of cerramientos) {
    const linea = lineaPorId.get(cerramiento.lineaId)
    if (!linea || !esConfiguracionCerramiento(cerramiento.configuracion, CATALOGO_SNAPSHOT)) continue
    if (cerramiento.varianteAcristalamiento !== '1' && cerramiento.varianteAcristalamiento !== '2') continue
    const horas = manoObra.filter((fila) => fila.lineaId === linea.id)
    const colocacion = horas.find((fila) => fila.concepto === 'COLOCACION')
    const precioHoraColocacion = colocacion?.horas && colocacion?.importe && Number(colocacion.horas) > 0
      ? dividirDecimal(colocacion.importe, colocacion.horas, 2)
      : null
    edicionPorLinea.set(linea.id, {
      configuracion: cerramiento.configuracion,
      serieCodigo: cerramiento.serieCodigo,
      vidrioCodigo: cerramiento.vidrioCodigo,
      acabadoCodigo: cerramiento.acabadoCodigo,
      acabadoAccesoriosCodigo: cerramiento.configuracion.acabadoAccesoriosCodigo ?? null,
      varianteAcristalamiento: cerramiento.varianteAcristalamiento,
      referencia: linea.referencia,
      cantidad: linea.cantidad,
      horasFabricacion: horas.find((fila) => fila.concepto === 'FABRICACION_ADICIONAL')?.horas ?? '0',
      horasColocacion: colocacion?.horas ?? '0',
      precioHoraColocacion,
      precioUnitarioManual: linea.pvpManual && linea.precioUnitario !== null ? Number(linea.precioUnitario).toFixed(2) : null,
    })
  }
  const precioColocacionDefecto = await leerPrecioHoraColocacion(db, await usuarioActual())
  const incompleto = presupuestoIncompleto(lineas)
  const siguiente = await documentoSiguiente(db, id)
  const facturacion = await leerFacturacion(db, id)
  const gastos = pagina === 'gastos' ? await leerGastos(db, id) : null
  const p = presupuesto
  const preguntarAlSalir = p.estado === 'PENDIENTE' && lineas.length > 0 && !await tieneRespuesta(db, id)

  const destinatario = resolverDestinatarioPresupuesto({
    clienteNombre: cliente?.nombre, potencialNombre: potencial?.nombre, nombreLibre: presupuesto.nombreLibre,
  })

  return (
    <Shell moduloActivo="presupuestos">
      <section className="al-document-window" aria-labelledby="titulo-presupuesto">
        <AtajosPresupuesto />
        <header className={`${styles.detailHeader} al-document-heading`}>
          <h2 id="titulo-presupuesto">Presupuestos de Clientes. Detalle</h2>
        </header>

        <PreguntaSalida key={id} presupuestoId={id} pendiente={preguntarAlSalir}>
        <div className="al-commandbar" aria-label="Acciones del presupuesto">
          <AceptarPresupuesto presupuestoId={id} disponible={facturacion.disponible} conFactura={facturacion.conFactura} />
          <EnlaceCerrar />
          <EnlaceEmitir presupuestoId={id} className={`${styles.pdfAction} al-command`} />
          <AccionesPagoGuardado presupuestoId={id} estado={p.estado} metodoPago={p.metodoPago} />
          <PasoSiguiente presupuestoId={id} estado={p.estado} conCliente={p.clienteCodigo !== null} siguiente={siguiente} />
          <EliminarPresupuestoBoton presupuestoId={id} numero={p.numero} revision={p.revision}
            estado={p.estado} origen="detalle" />
          <span className="al-status" data-status={presupuesto.estado}>{presupuesto.estado}</span>
        </div>
        </PreguntaSalida>

        <div className={`${styles.headerRow} al-ficha-meta`}>
          <span>Nº <strong className="cifra">{referenciaPresupuesto(p.numero, p.revision)}</strong></span>
          <span>Fecha {presupuesto.fecha ? new Date(presupuesto.fecha).toLocaleDateString('es-ES') : '—'}</span>
          <span>Serie {presupuesto.serie}</span>
          <span>Tarifa {presupuesto.tarifa}</span>
          <span>{destinatario}</span>
          {facturacion.conFactura !== null && <span>{facturacion.conFactura ? 'Con factura' : 'Sin factura'}</span>}
          {presupuesto.obraTexto && <span>Obra: {presupuesto.obraTexto}</span>}
        </div>

        {p.estado === 'PENDIENTE' && <div className="al-ficha-edit">
          <EditarCabecera datos={{ presupuestoId: id, clienteCodigo: p.clienteCodigo,
            clienteNombre: cliente?.nombre ?? null, potencialCodigo: p.potencialCodigo, nombreLibre: p.nombreLibre,
            obraTexto: p.obraTexto, formaPago: p.formaPago, observaciones: p.observaciones,
            ...([p.descuentoPp, p.recargoEquivalencia, p.retencion].every(valor => valor === null || Number(valor) === 0)
              ? { descuento: p.descuento } : {}) }} />
        </div>}

        {gastos ? <PaginaGastos datos={{ presupuestoId: id, ...gastos,
          editable: p.estado === 'PENDIENTE' }} /> :
        <PreferenciaMedidasPresupuesto presupuestoId={id} inicial={p.medidasNuevasVentanas}>
        <CatalogoDiseno plantillas={plantillas} sinDibujo={sinDibujo} usos={usos}>
        <NombresSerie nombres={nombresSerie}>
        <EdicionLineaActiva>
        {p.estado === 'PENDIENTE' && (
          <AltaSinEdicionActiva>
            <AnyadirLinea presupuestoId={id} series={series.map((serie) => serie.codigo)} acabados={acabados}
              catalogoUniones={catalogoUniones} cotasCatalogo={cotasCatalogo} complementosCatalogo={complementosCatalogo}
              mosquiteras={mosquiteras} precioColocacionDefecto={precioColocacionDefecto} />
          </AltaSinEdicionActiva>
        )}

        <BannerArticulosFaltantes presupuestoId={id} tarifa={presupuesto.tarifa} datos={faltantes}
          editable={p.estado === 'PENDIENTE'} />
        <PreciosPendientes presupuestoId={id} tarifa={presupuesto.tarifa} lineas={pendientesPrecio}
          editable={p.estado === 'PENDIENTE'} />
        <div className={`${styles.tableScroll} al-ficha-lines`} tabIndex={0}
          aria-label="Líneas del presupuesto, tabla desplazable">
          <table className={`${styles.budgetTable} text-sm`}>
            <thead><tr>
              {['Artículo', 'Descripción', 'Referencia', 'Acabado', 'Cdad.', 'Ancho(mm)', 'Alto(mm)', 'Precio', 'Dto', 'Total', 'Dibujo', ''].map((titulo, indice) => (
                <th key={titulo + indice} className="border-b px-3 py-2.5 font-medium" style={{
                  borderColor: 'var(--al-border)', color: 'var(--al-text-muted)',
                  textAlign: indice >= 4 && indice <= 9 ? 'right' : 'left',
                }}>{titulo}</th>
              ))}
            </tr></thead>
            <tbody>{lineas.length === 0 ? (
              <tr><td colSpan={12} className="px-4 py-10 text-center" style={{ color: 'var(--al-text-muted)' }}>
                Todavía no hay líneas. Elige una estructura en el escaparate.
              </td></tr>
            ) : lineas.map((linea) => (
              <LineaPresupuesto key={linea.id} linea={linea} cargos={cargosPorLinea.get(linea.id)} presupuestoId={id} editable={p.estado === 'PENDIENTE'}
                resultado={resultadosPorLinea.get(linea.id) ?? null}
                manoObra={manoObra.filter(f => f.lineaId === linea.id)}
                despiece={piezasPorLinea.get(linea.id) ?? []} edicion={edicionPorLinea.get(linea.id) ?? null}
                series={series.map((serie) => serie.codigo)} acabados={acabados} catalogoUniones={catalogoUniones}
                cotasCatalogo={cotasCatalogo} complementosCatalogo={complementosCatalogo}
                precioColocacionDefecto={precioColocacionDefecto} />
            ))}</tbody>
          </table>
        </div>
        </EdicionLineaActiva>
        </NombresSerie>
        </CatalogoDiseno>
        </PreferenciaMedidasPresupuesto>}

        <div className="al-ficha-totals">
          <dl className={`${styles.totals} w-72 text-sm`}>
            {[...(Number(presupuesto.descuento) ? [['Subtotal', presupuesto.subtotal],
              [`Descuento ${Number(presupuesto.descuento)}%`, String(Number(presupuesto.baseImponible) - Number(presupuesto.subtotal))]] : []),
              ['Base imponible', presupuesto.baseImponible], [`IVA ${Number(presupuesto.tipoIva)}%`, presupuesto.cuotaIva]].map(([etiqueta, importe]) => (
              <div key={etiqueta} className="flex justify-between py-1">
                <dt style={{ color: 'var(--al-text-muted)' }}>{etiqueta}</dt>
                <dd className="cifra">{incompleto ? 'sin valorar' : eur.format(Number(importe))}</dd>
              </div>
            ))}
            <div className="mt-2 flex justify-between border-t pt-2 text-base font-semibold" style={{ borderColor: 'var(--al-border)' }}>
              <dt>Total</dt><dd className="cifra">{incompleto ? 'sin valorar' : eur.format(Number(presupuesto.total))}</dd>
            </div>
            {incompleto && <p className="mt-2 text-xs" style={{ color: 'var(--al-warn)' }}>
              Hay líneas con cálculo pendiente. El presupuesto no tiene un total válido.
            </p>}
          </dl>
        </div>
        <CobrosDocumento documento={{ tipo: 'presupuesto', id }} />
        <PestanasFicha activa={pagina} fichaHref={`/dashboard/presupuestos/${id}`} />
      </section>
    </Shell>
  )
}
