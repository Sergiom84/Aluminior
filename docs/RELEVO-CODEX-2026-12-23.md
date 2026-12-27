# Relevo a Codex — 23/12/2026

Encargo vigente. Objetivo de Sergio: que Aluminior genere los mismos presupuestos y facturas que Productor, comprobado al céntimo y desde la interfaz, como lo haría el titular.

## 1. Antes de tocar nada

1. Carpeta `C:\Users\laral\Documents\Aluminior`, rama `main`, publicada (F2 en `763c2d5`, 26/12/2026). Subir a `main` despliega en Render: trabaja en una rama nueva. Comprueba `git status --short --branch` y `git log --oneline -3`.
2. Lee `AGENTS.md`, la primera entrada de `docs/ESTADO-ACTUAL.md` y la línea 3 de `ROADMAP-PARIDAD-PRODUCTOR.md`. El detalle privado está en `export_datos/revision-231226/REVISION.md`: no se versiona ni se citan clientes.
3. `PROMPT-GR1-OTRO-AGENTE.md` está sin seguimiento y es antiguo: no lo sigas ni lo borres.

**Límites.** No publicar, desplegar ni tocar Supabase o Render sin que Sergio lo pida. Empresa `0016`: solo mirar; las pruebas en Productor, en la `0017`. No abrir el MDB activo: trabajar sobre copia. No inventar reglas: sin evidencia, se documenta como hipótesis. El PVP manual no cuenta como paridad del cálculo.

## 2. Ya hecho, no repetir

En el ensayo del 23/12 los presupuestos 260663–260672 tenían en local la misma base, IVA y total que Productor. Los resultados actuales y la segunda pasada están en la primera entrada de `docs/ESTADO-ACTUAL.md`. Siete por cálculo automático (260663, 260664, 260666, 260667, 260669, 260670 y 260672) y tres con PVP manual (260665, 260668 y 260671).

También están hechos: puertas en `Diseño específico`, PVP manual al editar, mosquitera de ventana, `Aca. Acc.` vacío, cotas `FI`/`FS`, descuento general, `COM017` por m², `VARIOS` con descripción y notas, y tubo superior `GMTUB60X60`.

## 3. Tareas, en orden

### T1. Ventanas `03V` con lados inclinados — HECHA en local, 23/12/2026
- **Resultado:** 547,00 € y 637,90 € por cálculo desde la interfaz; 581 pares idénticos de 1.017. Regla y límites en [EVIDENCIA-LADO-INCLINADO](paridad/EVIDENCIA-LADO-INCLINADO-2026-12-23.md). No repetir. Lo que sigue es el encargo original.
- **Problema:** las dos `03V` del 260663 (547,00 € y 637,90 €) solo cuadran con PVP manual. El diseñador no admite marcos inclinados.
- **Dónde:** `packages/core/src/despiece/diseno-propio/`, `packages/core/src/estructuras/diseno-propio/` y `[id]/_components/disenador/diseno-propio/` en la web de presupuestos.
- **Cómo:** demuestra primero la regla de cortes, ángulos y vidrio con los diseños reales y `scripts/contraste-diseno-propio.ts`.
- **Hecho cuando:** las dos líneas salen al céntimo sin PVP manual desde la interfaz, y el contraste conserva al menos 567 pares idénticos de 1.017. Si no hay regla demostrable, queda documentado.

### T2. Contrato de facturas con origen y anticipos — APROBADO por Sergio, 23/12/2026
- **Resultado:** [CONTRATO-FACTURAS](paridad/CONTRATO-FACTURAS-2026-12-23.md). Albarán como documento propio. Lo que sigue es el encargo original.
- **Problema:** Aluminior no tiene módulo de facturas.
- **Evidencia:** facturas 260224–260233. La 260232 descuenta 801,53 € con una línea `CAC` negativa, cobrados en la 260225; la 260233 guarda referencia de origen.
- **Hecho cuando:** hay un documento en `docs/paridad/` con flujo desde presupuesto o pedido, campos, numeración, relaciones, anticipos y casos de aceptación al céntimo, separando lo demostrado de las hipótesis, y una partición en entregas. Sin código ni migraciones hasta que Sergio lo apruebe.

### T3. Implementar facturas
- **F1 HECHA en local, 23/12/2026:** cinco facturas iguales a Productor desde la interfaz. Resultado, PVP manuales e hipótesis en el [apartado 10 del contrato](paridad/CONTRATO-FACTURAS-2026-12-23.md). No repetir.
- **F2 HECHA y publicada, 26/12/2026:** cobros a cuenta y vencimiento; la 260226 coincide con Productor. Migración `0042` ya en Supabase. Resultado en el [apartado 11 del contrato](paridad/CONTRATO-FACTURAS-2026-12-23.md). No repetir.
- **F3 HECHA, 26/12/2026, commit `e6f468b`; en `main` con el PR #6:** pedido entre presupuesto y albarán; la 260227 y la 260228 coinciden con Productor. Migración `0043` aplicada en Supabase el 26/12. Resultado en el [apartado 12 del contrato](paridad/CONTRATO-FACTURAS-2026-12-23.md). No repetir.
- **F4 HECHA y publicada, 27/12/2026, PR #7:** anticipo facturado, línea `CAC` y línea añadida al pedido; la 260225 y la 260232 coinciden con Productor. Con anticipo facturado, las revisiones y copias del presupuesto no se pueden facturar. Migraciones `0044` y `0045` ya en Supabase. Resultado y límites en el [apartado 13 del contrato](paridad/CONTRATO-FACTURAS-2026-12-23.md). No repetir.
- Pruebas mínimas: albarán no facturable dos veces, altas simultáneas sin repetir ni saltar número, factura intacta si cambia el presupuesto o el cliente, y línea sin valorar que impide emitir.
- La T3 completa, hecha cuando las diez facturas 260224–260233 se reproducen en local desde la interfaz con la misma base, IVA y total.

### T4. Cuatro diferencias sin regla
| Documento | Automático | Productor | Pista |
|---|---:|---:|---|
| 260665, una línea `1O` | 744,97 € | 745,82 € | Medida del vidrio, 0,7344 m² |
| 260671 | 364,82 € | 364,80 € | Redondeo de `GM307` |
| 260668, cuatro líneas | | 0,01–0,04 € por línea | Cómo se aplica la comisión |
| 260384, `GRUPO` | 2.120,73 € | 2.113,10 € | Reparto del tubo vertical que toca tres piezas; contrato de facturas, apartado 10 |

**Actualización 24/12/2026:** el medio céntimo y la comisión (entre 99,99) ya están resueltos y aplicados en local; no repetirlos. Siguen sin regla el vidrio de la 260665 y el reparto de la 260384; falta repetir la 260671 con la regla nueva. Ver [desviaciones](paridad/DESVIACIONES-PRODUCTOR-2026-12-24.md).

Consulta antes `docs/paridad/CAUSAS-CERRADAS.md`. Una regla solo entra si explica otros documentos además del suyo y no empeora ninguno. Hecho cuando cada diferencia tiene regla demostrada o queda cerrada con su evidencia.

### T5. PDF frente al impreso de Productor
- Comparar los diez presupuestos: textos, orden, dibujos, medidas, precios, descuento, saltos de página y pie. Los importes del PDF del 260663 son correctos; el aspecto no se ha comparado.
- Resolver aquí tres dudas: orden del texto de la mosquitera en la descripción (hoy es hipótesis), alto que se imprime con compacto y descripción comercial de la serie.

### T6. Dibujos que faltan
- `3HO` y el tubo superior `GMTUB60X60` se valoran, pero no se dibujan.

### T7. Redibujar el 260672 desde la interfaz
- 25/12: montado, guardado y reabierto mediante Computer Use como `Nombre` (260002 local), grupo 2520 × 1530 mm con travesaño acreditado por el despiece. Base 1.699,45 € frente a 1.699,48 € de Productor; queda por demostrar la cota exacta y la diferencia de 0,03 €. No repetir la creación de la ficha. Segunda pasada del 25/12: se reabrió y mantiene el residuo de 0,03 €; solicitar cota original del travesaño antes de corregir.

### T8. Puertas guardadas con el fallo antiguo
- Los `Diseño específico` de puertas guardados antes conservan marco de ventana y un precio menor. Preparar una consulta de solo lectura que los localice en producción; ejecutarla solo con permiso de Sergio. Se corrigen con `Restablecer catálogo` y rehaciendo el diseño, sin cambiar importes por detrás.

### T9. Migraciones y publicación — HECHA, 26/12/2026
- Supabase tiene las 46 migraciones del repositorio (0000–0045). No repetir.
- **Publicación de F4, 27/12/2026: PR [#7](https://github.com/Sergiom84/Aluminior/pull/7) — HECHA; no repetir `db:migrate` ni la fusión.** Registro remoto comprobado antes (44, sin diferencias ni transacciones abiertas) y después (46). CI del PR en verde. Desplegado `639a690` a las 07:49 UTC y mirado sin crear documentos: presupuestos (con el detalle del 260086), pedidos, albaranes y facturas cargan y el servidor no registra errores.
- Respaldo previo: `export_datos/respaldos/supabase-antes-0044-20261227` (77 tablas y 473.990 filas; restaurado en local sin diferencias, con control negativo).
- «Facturar» es visible en producción. Las facturas de Aluminior son solo ensayo (contrato, apartado 7) y no se pueden borrar; no hay interruptor para ocultarla.
- **Para la próxima migración, con permiso expreso de Sergio:** comparar el registro remoto con `_journal.json` en solo lectura, respaldar y comprobar el respaldo, `npm run db:migrate` (usa el `.env`, Supabase), comprobar, y después subir a `main`.
- **Publicación de F3 y T10 a T13, 26/12/2026: PR [#6](https://github.com/Sergiom84/Aluminior/pull/6).** Orden seguido, que vale para la próxima, cada paso con permiso de Sergio:
  1. Subida de la rama — HECHA.
  2. Leer en Supabase el registro de migraciones: se esperan 43 (hasta `0042`); el repositorio tiene 44.
  3. Respaldar y comprobar el respaldo restaurándolo en local.
  4. `npm run db:migrate`. La `0043_pedidos` crea `pedidos` y `pedidos_lineas` con RLS, añade columnas a `albaranes`, `albaranes_lineas` y `cobros_a_cuenta`, y sustituye el `check` de documento de los cobros por uno que admite pedido.
  5. Comprobar 44 migraciones, y después avanzar `main` (sin commits propios pendientes a 26/12) y subirlo.
  6. Comprobar el despliegue mirando, sin crear documentos.
- **Pasos 1 a 5 — HECHOS el 26/12/2026; no repetir `db:migrate` ni la fusión.** El PR #6 se fusionó con esta nota dentro. Paso 6 — HECHO: Desplegado `f84438d` el 26/12/2026 a las 23:03 UTC y mirado sin crear documentos: sin errores en el servidor; pedidos, albaranes, facturas, presupuestos y el detalle del 260086 cargan. Antes: 43 entradas hasta `0042`. Después: 44 hasta `0043_pedidos`, con los mismos hashes que el repositorio, y `pedidos` y `pedidos_lineas` con RLS y sin permisos para `anon` ni `authenticated`. CI del PR #6 en verde en `a639eec`.
- **Antes de la próxima migración, mirar `pg_stat_activity`:** el primer `db:migrate` agotó los 2 minutos porque dos sesiones de un respaldo colgado seguían en transacción y bloqueaban `albaranes`. No aplicó nada; al cerrarlas pasó a la primera. El script de respaldo corta ahora solo las sesiones paradas.
- Último respaldo: `export_datos/respaldos/supabase-antes-0043-20261226` (75 tablas y 473.989 filas de `public` y registro de migraciones; restaurado en local sin diferencias, con control negativo). Se repite con `export_datos/respaldos/respaldo-supabase.mjs <respaldar|restaurar> <raíz> <carpeta>`, solo en el portátil. En este PC no hay `pg_dump` 17, el que pide el servidor, y `COPY` por `postgres.js` se queda colgado contra Supabase.
- Para migrar en local, dar siempre la URL local explícita: el valor por defecto es producción.

### T10. Cargos adicionales y artículos por metro o m² — HECHA, las cuatro partes; en `main` con el PR #6
- **Por qué:** en la 260227 hubo que teclear 41,82 € que Productor calcula. Allí la guía `GM653` es un cargo adicional de la persiana `COM005`. Hasta el 26/12 Aluminior solo admitía un importe `VARIOS`, y ninguno en ventanas y conjuntos.
- **Evidencia (copia del 23/12, solo lectura):** 258 cargos en 254 líneas. 254 son `VARIOS` por unidad y 4 van por metros: `GM653` en `nDoc` 1292, 1410 y 1422, y `GM40X40` en 938. En los 258, importe = metraje × precio; en los 4 por metros, metraje = cantidad × largo y el precio es el de la tarifa 1 para el acabado del cargo, que puede no ser el de la persiana.
- **Dónde está:** regla en `packages/core/src/precios/cargos-adicionales.ts` (sin cambios); lectura de tarifa, guardado y copia en `_lib/cargos-adicionales/`; cálculo único para alta, edición y vista previa en `_lib/articulos/precio-suelto.ts`; tabla en `[id]/_components/cargos-adicionales/`. No ha hecho falta migración.
- **Primera parte — HECHA en local, 26/12/2026; no repetir.** Vista en la interfaz con reapertura, teclado y 375 px: `COM005` de la 260227, 462,09 € (270,27 + `VARIOS` 150,00 + `GM653` 41,82 calculado); `PSM001` de 938, 224,80 € (145,44 + 50,00 + `GM40X40` 29,36 calculado). Las otras tres mosquiteras de 938 también coinciden (318,14, 193,18 y 199,21) y prueban que el cargo es por unidad de línea. La comisión se aplica después de sumar los cargos. Un cargo sin precio, por m², sin alto o con mínimo o múltiplo deja la línea sin valorar. Una línea antigua conserva su importe: avisa al abrirla y solo se recalcula si se cambian los cargos y se confirma. Criterio que se fijó: se acepta si la `COM005` de la 260227 da 462,09 € con `VARIOS` 150,00 y `GM653` `VS` 2 × 1.550 mm, sin teclear 41,82, y si 938 da 224,80 €. En 1292 (250,00 €) `COM009` lleva la tarifa anterior a 92,48. En 1410 la suma por unidad es 388,15 € y la línea guarda 1.164,00 €: aclarar la cantidad y el precio antes de usarla. Las líneas ya guardadas con importe `VARIOS` no deben cambiar.
- **Segunda parte, los mismos cargos en ventanas y conjuntos — HECHA en local, 26/12/2026, con commit y sin publicar; no repetir.** El importe lo calcula `valorarCargos`, sin otra regla. Sin migración.
  - **Visto en la interfaz (260005, `PRUEBA T10 VENTANAS`, base local):** C2, 244,56 €; C3, 310,73 €; C4, 259,93 €; C5, 2 ud., 489,12 €. Los cuatro, iguales al reabrir y guardar. Conjunto de dos `C2` con un cargo en cada una: 555,29 € (2 × 209,93 + 34,63 + 100,80). Ese conjunto no se ha hecho en Productor. Deshacer, rehacer, foco y 375 px, vistos.
  - **Dónde está:** `core/src/estructuras/cargos-modulo.ts`; validación y valoración en `_lib/cerramientos/cargos-elementos.ts`; aviso de precio pendiente en `_lib/precios-manuales/cargos-cerramiento.ts`; pestaña en `disenador/panel-cargos.tsx`, con la tabla común `cargos-adicionales/filas-cargo.tsx`.
  - **Verificación:** web 1.304 de 1.304 con base local, core 1.323 de 1.323, tipos y `check:architecture` limpios. Siete controles negativos (no sumar, cargo sin valorar como cero, aceptar el precio del navegador, total sin cargos, total del conjunto, deshacer y validación): los siete hacen fallar las pruebas.
  - **Decisiones propias, contrastadas el 26/12/2026** ([ensayo §9](paridad/ENSAYO-T10-PRODUCTOR-0017.md)): confirmadas `Actualizar a todos` no copia los cargos, un hueco con cargos los suma, el PVP manual es final y no los suma, y no salen en la descripción. Sustituir la estructura los conserva: sigue siendo propia, Productor no lo permite. Despiece y producción: Productor los mete en el despiece del elemento; Aluminior también desde la T11, punto 6.
  - **Boceto (26/12/2026):** `output/propuesta-cargos-ventanas/propuesta.html`, solo en el portátil. Aprobado por Sergio.
  - **Los cargos son de cada elemento, no del grupo:** en EMP0013 a EMP0016 hay 15 cargos en conjuntos (`VCargosAd.nLinEstr`), y los 15 cuelgan de un elemento.
  - **Pantalla:** `Cargos Adic.` está en `disenador/barra-disenador.tsx` como vista de la barra inferior de `disenador-estructura.tsx`, con la tabla de `cargos-adicionales/`. Muestra los cargos del elemento seleccionado; al tocar otro elemento no se sale de la vista; una unión pasa a `Propiedades`. Totales: `Total Cargos` del elemento y, si hay varios, del conjunto. El recuento del botón y el total del conjunto son añadidos propios, no vistos en Productor.
  - **Guardado:** campo `cargos` en `ModuloCerramiento` (`core/src/estructuras/cerramiento.ts`), como `compacto` o `mosquitera`, para que se copie, borre y deshaga con el elemento, sin migración. `lineas_cargos` no distingue elementos: por eso no se usa aquí.
  - **Precio:** se suma al precio por unidad antes de la comisión (`_lib/cerramientos/importes-linea.ts`). Un cargo sin valorar deja la línea incompleta. Con prueba automática: copia, vuelta a guardar, PVP manual y aviso de precio pendiente.
- **Tercera parte, sueltos por metro y m², y cargos por m² o con mínimo o múltiplo — HECHA en local el 26/12/2026, con commit y sin publicar; no repetir.** Aprobada por Sergio.
  - **Regla:** la de `importeFila`, sin otra nueva. Mínimo, múltiplo y redondeo van por pieza. Sueltos en `_lib/articulos/precio-por-metraje.ts`; datos de la ficha en `_lib/articulos/regla-metraje.ts`; cargos en `core/src/precios/cargos-adicionales.ts`. El precio por unidad se guarda con cuatro decimales para que `Cdad.` × precio dé el importe exacto.
  - **Resultado:** A1 a A8 y B1 a B5, iguales a Productor. B6 da 286,50 y Productor 286,49: anotado, no se imita. B7, sin largo, sigue sin valorar.
  - **Otra evidencia:** las 84 líneas sueltas por metro o m² sin precio manual de EMP0013 a EMP0016 cumplen importe = metraje × precio. El recargo por medida se aplica a los sueltos por pieza: `V4204` 2 × 1.450 × 1.857 mm a 51,84 (48,00 + 8 %), presupuesto 938 de EMP0014; es un solo caso.
  - **Siguen sin valorar:** cargo con recargo por medida (vidrio desde 2 m²), sin ningún caso; mínimo por metro lineal; y cualquier medida ausente.
  - **Montaje de persianas sueltas (26/12/2026):** los 16 cajones, `COM001` a `COM016`, llevan 15 minutos de `MOCOMP`, y `COM017`, ninguno. Las 76 líneas sueltas de cajones de EMP0013 a EMP0016 llevan 15 sin excepción: `COM009` 41, `COM005` 18, `COM001` 14, `COM013` 2 y `COM007` 1. Los otros 11 no tienen ventas sueltas: van por analogía, aprobado por Sergio. En 69 de 1.130 compactos dentro de un grupo son 5 minutos: no aplica a las sueltas. Está en `_lib/articulos/elemento-suelto.ts`; `COM001` da los 141,87 y 119,48 € del presupuesto 39 de EMP0015. Todos admiten ya `Cargos Adic.`
  - Una línea ya guardada sin valorar no cambia sola: se recupera con `Revalorar artículo`.
  - **Visto en la interfaz (260004):** `PAN16` 3 × 500 × 600, 94,50 €; `COM005` con cargo `PAN16` 2 × 500 × 600, 333,27 €, también al reabrir.
  - **Redondeo del total sin tocar:** `Math.round` puede dejar un céntimo menos cuando el importe acaba justo en medio céntimo (1,0050 × 3 = 3,01, fijado por una prueba). Ningún caso histórico lo distingue.
- **Pantalla (aprobada por Sergio el 26/12/2026 y hecha):** en `Artículos`, con una persiana o mosquitera suelta, la tabla `Cargos Adic.` sustituye a `Cargo VARIOS`, en alta y al editar: Artículo, Acabado, Cdad., Ancho, Alto, Metraje, Precio, `Respetar PVP`, Total y `Total Cargos`. Escribir el precio marca `Respetar PVP`. El catálogo de mosquiteras del diseñador conserva su campo `Cargo VARIOS`, que ahora se guarda también como cargo. Copiar y revisar conservan los cargos.
- **Cuarta parte, artículo o cargo sin precio — HECHA en local, 26/12/2026; no repetir.** Idea y pantalla aprobadas por Sergio. Reutiliza el aviso y el diálogo de `[id]/_components/precios-pendientes/`.
  - **Dónde está:** qué falta (precio o regla), en `_lib/articulos/falta-precio.ts`, con el resultado de `precioSuelto`; qué se pide en cada destino, en `_lib/precios-manuales/articulo-suelto.ts`; guardado en una sola transacción, en `aplicar-articulo.ts`.
  - `En la tarifa N`: solo si todo lo que falta es un precio. Alta `de_usuario` en la unidad del artículo y línea por cálculo. No sustituye un PVP existente ni cambia líneas de otros presupuestos.
  - `Solo en este presupuesto`: precio en el cargo con `Respetar PVP` si el resto se calcula; si falta el precio o la regla del artículo, o la regla de un cargo, PVP manual de la línea. Ese PVP es final: incluye los cargos, retira su detalle y no suma comisión.
  - Sin regla o sin un dato (m² suelto, mínimo o múltiplo en cargos, cargo por metros sin alto, precio de montaje) no se ofrece la tarifa.
  - `Revalorar artículo` aparece ahora en cualquier artículo pendiente: así se recupera una línea de otro presupuesto cuyo precio se dio de alta después.
  - Al añadir un artículo sin precio ya no se abre además «Línea guardada sin importe»: quedaba en pantalla después de poner el precio. En cerramientos ese aviso sigue igual y no se ha tocado.
  - **Visto en la interfaz (260004, `PRUEBA T10 PRECIOS`, precios inventados):** `PSM001` `I`, 145,44 € por tarifa; `PSM001` `MET` × 2, 290,00 € manual; `COM005` con `PSG100` (precio en el cargo) y con `PSG120` (tarifa), 308,96 € cada una; `PAN16` × 2, 201,60 € manual; `COM005` con cargo `PAN16`, 400,00 € manual.
  - **Límites:** una línea con PVP manual solo admite editar la ubicación; para volver al cálculo hay que borrarla y crearla. El aviso no detecta un importe distinto del de Productor: eso se busca con el banco de contraste. No se ha contrastado con Productor.
- **Ensayo en Productor, HECHO el 26/12/2026; no repetir:** los 20 casos para la segunda y la tercera partes, con sus importes, en [ENSAYO-T10-PRODUCTOR-0017](paridad/ENSAYO-T10-PRODUCTOR-0017.md) §7, y cotejados con Aluminior en §8: 2 iguales, 14 sin valorar y 4 ventanas que no admiten cargos; ningún importe distinto. Los puntos 1, 2 y 3 de su propuesta están hechos (tercera y segunda partes).
- **Datos que falten, con Computer Use (idea de Sergio, 26/12/2026):** cuando la copia no aclare una regla, la sesión principal puede montar el caso en Productor, siempre en la empresa 0017 y siguiendo `AGENTS.md` y `docs/CONTINUAR-EN-WINDOWS.md` §0. Cambiar una sola cosa por ensayo, anotar pantalla y desglose, y leer después una copia de la 0017. Primero se agota la copia de la 0016. Ensayos útiles: cargo por m² (`PAN16`), cargo por metros en una ventana y en un conjunto, mínimos y múltiplos en cargos, y un perfil suelto por metros sin PVP manual.
- **Medidas con uniones: ya resuelto, no es tarea.** La unión no agranda el conjunto; cada pieza pierde medio grosor por cada unión que toca, a lo ancho si están al lado y a lo alto si están encima. Ejecutado el 26/12 con piezas de 1.200 × 1.200 y tubo de 60: dos al lado, 1.170 y 1.170 de ancho; tres al lado, 1.170, 1.140 y 1.170 (con unión `Interior`, 1.160 las tres); dos encima, 1.170 y 1.170 de alto. En las 784 piezas de conjunto de la 0016 acierta el ancho en 681. Las reglas y sus excepciones, en `medidas-uniones.ts` y `tipo-union.ts`. Las guías de persiana son otra cosa: `descuento-guias.ts`.
- Las demás diferencias de cálculo y su orden están en [desviaciones](paridad/DESVIACIONES-PRODUCTOR-2026-12-24.md); la siguiente es el reparto del despunte de cabecera.

### T11. Mejoras vistas al hacer la T10 — HECHA, 26/12/2026
No bloquean la publicación de F3 y T10. No repetir ningún punto.
1. **Cargos en conjuntos, contraste con Productor (0017) — HECHO el 26/12/2026.** Resultados en el [ensayo T10](paridad/ENSAYO-T10-PRODUCTOR-0017.md) §9 (presupuesto 260512 de la 0017). El conjunto da 555,29 € en los dos. Confirmadas `Actualizar a todos`, hueco con cargos, PVP manual y la descripción e impreso. Sustituir la estructura no existe en Productor. El ensayo no cambió código. Sus dos diferencias, en el punto 6.
2. **Aviso de cambios pendientes — HECHO en local, 26/12/2026; no repetir.** Bajo el dibujo sale el texto de `motivoSinGuardar`, el mismo que ya usaba `Aceptar`. Visto con un segundo elemento sin medidas en las siete vistas, también desde `Cargos Adic.` del otro elemento y a 375 px: «Elemento 1 · C2: falta el ancho y el alto.». Si hay varios pendientes, nombra el primero.
3. **Tabla de cargos en móvil — HECHO en local, 26/12/2026, con boceto aprobado por Sergio; no repetir.** Hasta 620 px de ancho cada cargo es una ficha: descripción y `Quitar`; Artículo y Acabado; Cdad., Ancho y Alto; Precio y `Respetar PVP`; Metraje y Total. Es la misma tabla con otros estilos (`cargos.module.css`, `data-etiqueta` en `filas-cargo.tsx`), común a ventanas y sueltos; en escritorio no cambia. Visto a 375 px con teclado: artículo que no existe, artículo por m², añadir, quitar y una persiana suelta, sin desplazamiento lateral. `Quitar` se ve arriba, pero con el tabulador sigue siendo el último de la ficha.
4. **Dividir `disenador-estructura.tsx` — HECHO en local, 26/12/2026; no repetir.** La barra inferior está en `disenador/panel-inferior.tsx` (129 líneas, sin estado); el diseñador baja de 387 a 320. Comprobado en la interfaz: descartar, mover, hueco, deshacer, rehacer, actualizar, actualizar a todos, uniones, eliminar, y guardar y reabrir un conjunto con cargos (555,29 €).
5. **Pruebas web en dos órdenes — HECHO en local, 26/12/2026; no repetir.** En `packages/web`: `npm run test:sin-base` (cuatro hilos, sin Docker, 67 s) y `npm run test:con-base` (de una en una, límite de 30 s). `npm test` lanza las dos seguidas. Lo que decide es el nombre: `*.integracion.test.ts` va con base; una prueba sin ese nombre que abra la base falla. Por eso `galce-vidrio` se ha renombrado. Total: 1.310, las 1.304 de antes más 5 del aviso y 1 de la ficha de móvil.
   - Con base se ejecutaron las 430 en tres partes a la vez (`--shard=1/3`…), cada una con su propia base local `_test`: 151 s. La orden entera seguida no se ha cronometrado. Dos partes no pueden compartir base.
   - El equipo tiene instalado Vitest 3.2.6, aunque `package.json` pide 4.1.11, que es el que usa GitHub: allí no se ha probado.
6. **Cargos en el despiece y unión `Interior` por defecto — HECHOS en local, 26/12/2026, pedidos por Sergio; con commit (`94ee004`), sin publicar; no repetir.**
   - Despiece: la regla en `core/src/estructuras/despiece-cargos.ts`; se graba en `_lib/cerramientos/escribir-resultados.ts`; la tabla, en `[id]/_components/despiece-linea.tsx`; producción los verifica y los lleva a las hojas. Sin migración.
   - Unión: `TIPO_UNION_NUEVA` en `core/src/estructuras/tipo-union-valores.ts`. Sin tipo sigue siendo `Exterior`.
   - Abierto: los artículos sueltos no tienen despiece en Aluminior, así que su cargo no figura en ninguno; Productor sí lo graba. Exige decidir el despiece completo del suelto.
   - Detalle, visto en la interfaz y límites: [ensayo T10](paridad/ENSAYO-T10-PRODUCTOR-0017.md) §9.

El céntimo de B6 no es tarea: decidido no imitarlo.

### T12. Hojas de producción con unión `U` o elemento invisible — HECHA, 26/12/2026, en `main` con el PR #6; no repetir
`produccion/_lib/verificar-despiece.ts` bloqueaba todo origen sin piezas («Material incompleto»). La unión `U` (`SIN UNION`) y el elemento invisible no las tienen por definición: los dos dejaban el documento sin hojas. Ahora los deja pasar `esOrigenSinMaterial` (`core/src/estructuras/resultado-cerramiento/sin-material.ts`), que exige la regla declarada, importe cero y ninguna pieza ni diagnóstico; un origen sin piezas que no la cumpla sigue bloqueando. Prueba: `produccion/_lib/sin-material-produccion.test.ts`. Sin migración ni cambios en importes o líneas guardadas.
- **Visto en la interfaz (base local):** 260007, dos `C2` de 1.200 × 1.200 con `U SIN UNION`, emite hojas de corte y de producción. Su copia 260010, con el segundo elemento convertido en hueco y guardada (345,36 €), también; el cargo `PAN16` de ese hueco sigue en las hojas, igual que se cobra.
- **Verificación:** core 1.327/1.327; web sin base 896/896 y con base 431/431; `npm run typecheck` sin errores; arquitectura sin infracciones. Controles negativos: sin la regla caen 3 pruebas; saltando todo origen sin piezas caen 4.
- **Límites:** no contrastado con Productor. `db` y `etl` no se repitieron: no cambian.

### T13. Hojas de producción de un conjunto con tapajuntas general — HECHA, 26/12/2026; no repetir
El origen `tapajuntas-conjunto` no es módulo ni unión y `verificar-despiece.ts` caía con `reading 'grosorMm'`: el conjunto se quedaba sin hojas. Sus medidas de referencia son ahora las de `contornoCerramiento`, las mismas con las que se valora y se corta (no la caja de `medidasCerramiento`, que cuenta los elementos invisibles). Prueba: `produccion/_lib/tapajuntas-conjunto-produccion.test.ts`.
- **Visto en la interfaz (260009, `PRUEBA T13 TAPAJUNTAS`, base local):** dos `C2` de 1.200 × 1.200 en `GMC400`, tubo `GMU038` y tapajuntas general `GMT001`; 457,38 €, 71 piezas y el aviso de la junta `V1000`. Las hojas salen: el tapajuntas mide 2.400 × 1.200, con `GM280` en 2 × 1.260 y 2 × 2.460.
- **Verificación:** web sin base 889/889 y con base 431/431; `npm run typecheck` sin errores; arquitectura sin infracciones; dos controles negativos (sin el arreglo y con la caja en vez del contorno), detectados.
- **Sin tocar:** las hojas nombran el origen «modulo tapajuntas-conjunto», y para todos los orígenes avisan «sin medidas de hueco» y «Ángulos de corte pendientes de confirmar».

## 4. Preguntas para el titular

1. ¿Cuándo escribe el PVP a mano: para redondear, por acuerdo con el cliente o porque Productor no calcula bien esa ventana?
2. ¿Cuándo factura un anticipo (línea `CAC`) y cuándo solo apunta el cobro? En 2026: una vez frente a 44. El resto del flujo está respondido con datos en el contrato de facturas.
3. ¿Por qué hay seis facturas al 0 % de IVA?

## 5. Entorno y comprobación

- 27/12, tras F4: `aluminior_real_test` añade la cadena de F4 (presupuesto 260011, pedido y albarán 260003, facturas 260003 y 260004) y una prueba móvil (presupuesto 260012 con su pedido 260004); las dos bases locales tienen la `0044`. Más tarde, el mismo día, el contenedor arrancó vacío: `aluminior_real_test` ya no existe (hay que volver a importarla para probar en navegador) y `aluminior_test` tiene hasta la `0045`.
- Docker `aluminior_pg_test` en `127.0.0.1:55433`: `aluminior_real_test` se recreó el 26/12 con el catálogo completo y la `0043`, y solo tiene las dos cadenas de F3 (presupuesto, pedido, albarán y factura 260001 y 260002, cliente ficticio `QAF3`); además, los presupuestos de prueba 260003 (`PRUEBA T10 CARGOS`) y 260004 (`PRUEBA T10 PRECIOS`; los dos precios que dio de alta en la tarifa local ya se han borrado; sus dos últimas líneas son de la tercera parte) y 260005 (`PRUEBA T10 VENTANAS`) con su copia 260006, ambos guardados antes del punto 6 de la T11; 260007 (`PRUEBA T11 DESPIECE`) y 260008 (`PRUEBA T11 HOJAS`), 260009 (`PRUEBA T13 TAPAJUNTAS`) y 260010 (copia de 260007 con un hueco, T12); los documentos de F1, F2 y del contraste ya no están; `aluminior_test` es para pruebas automáticas. **Los datos están en memoria y se pierden al parar el contenedor.**
- Antes de arrancar la aplicación, mira si ya hay un servidor en el 3002: dos `next dev` a la vez estropean `.next`. La URL de un presupuesto usa su identificador interno, no su número.
- Aplicación local: configuración `web-local-real` de `.claude/launch.json`, `http://127.0.0.1:3002`.
- Compacto: Productor guarda el alto de la ventana. En Aluminior se teclea `Largo` + `AltoCajon`, con «Descontar del hueco» marcado.
- El equipo tiene poca memoria: suites y tipos de uno en uno. En `web`, `test:sin-base` y `test:con-base` ya llevan su reparto; en los demás paquetes, `--pool=threads --maxWorkers=1 --minWorkers=1`.
- Verificación del 26/12, tras T11 (punto 6): core 1.327/1.327; web sin base 887/887 y con base 431/431; `npm run typecheck` sin errores; arquitectura sin infracciones; ocho controles negativos, los ocho detectados. `db` y `etl` no se repitieron: no cambian.
- Verificación del 26/12, tras T11 (puntos 2 a 5): web sin base 880/880 y con base 430/430; tipos de core y web sin errores; arquitectura sin infracciones; cuatro controles negativos, los cuatro detectados. `core`, `db` y `etl` no se repitieron: no cambian. Las pruebas con base son anteriores al punto 3, que solo cambia la pantalla. Las líneas ya guardadas, idénticas antes y después.
- Verificación del 26/12, tras T10 (segunda parte): core 1.323/1.323; web completa, con base, 1.304/1.304; tipos de core y web sin errores; arquitectura sin infracciones; siete controles negativos, los siete detectados. `db` y `etl` no se repitieron: esta parte no los cambia.
- Verificación del 26/12, tras T10 (tercera parte): core 1.319/1.319; web completa, con base, 1.286/1.286; tipos de core y web sin errores; arquitectura sin infracciones; cuatro controles negativos, los cuatro detectados. `db` y `etl` no se repitieron: esta parte no los cambia.
- Verificación del 26/12, tras T10 (cuarta parte): web con base 393/393; web sin base 871/871; tipos sin errores; arquitectura sin infracciones. `core`, `db` y `etl` no se repitieron: esta parte no los cambia.
- Verificación del 26/12, tras T10 (primera parte): core 1.312/1.312; db 56/56; web con base 338/338; web sin base 906/906, más las 4 de `tabla-cargos.test.tsx`, añadidas después; tipos sin errores; arquitectura sin infracciones. `etl` no se repitió: no cambió.
- Verificación del 26/12, tras F3: core 1.312/1.312; db 56/56; etl 115 y 1 omitida; web sin base 893/893; web con base 326/326; tipos sin errores; arquitectura sin infracciones. No lanzar a la vez dos bloques web con las mismas pruebas de base: comparten `aluminior_test`.
- Verificación del 25/12, tras F2: core 1.309/1.309; db 56/56; web sin base 849/849; web con base 356/357, y la restante (herrajes, límite de 5 s) pasa sola; tipos sin errores; arquitectura sin infracciones.
- Verificación anterior, 23/12, tras F1: core 1.234/1.234; db 56/56; web 1.130/1.135 en la pasada completa, y las 5 restantes (límite de 5 s) pasan al repetir solos `linea-valorada` y `gastos`; tipos de core y web sin errores; arquitectura sin infracciones.
- Pruebas con base de datos: `TEST_DATABASE_URL` debe decir `localhost`, no `127.0.0.1`; si no, la conexión exige TLS y falla.
- Cada entrega: prueba con control negativo, `npm run typecheck`, `npm run check:architecture`, recorrido en la interfaz con reapertura y actualización de estado, roadmap y este relevo.
- July desde este equipo: `powershell -File C:\Users\laral\Documents\Memor-IA\apps\july\scripts\july.ps1 <orden>`. El MCP no conecta porque está configurado con `pwsh`, que no está instalado.

## 6. Mensaje para iniciar otra conversación

F3 y T10 a T13 se publicaron el 26/12/2026 con el PR #6, y F4 el 27/12 con el PR #7; Supabase está hasta la `0045`. `output/`, la base
local y Productor solo están en el portátil.

> Continúa Aluminior en `C:\Users\laral\Documents\Aluminior`. Lee `AGENTS.md`, `docs/CONTEXTO-OPERATIVO.md`, `docs/ESTADO-ACTUAL.md` y la T9 de `docs/RELEVO-CODEX-2026-12-23.md`. F4 está publicada: no la repitas. Siguiente: la generación de presupuestos (juntas y ventanas); pregúntame por dónde empezar. Límites: las migraciones, solo en las bases locales; el `.env` apunta a producción; sin tocar `main`, Supabase ni Render; commit y push, solo cuando yo lo pida. Respuestas cortas.

