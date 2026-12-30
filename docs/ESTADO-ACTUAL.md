# Estado actual de Aluminior

30/12/2026, respuestas del titular (`260101` y `260102`) · **Publicado con el PR #16 (`6f310b4`, live en Render) y visto en producción: la línea del `260103` pasa de sin importe a 846,67 €.** El titular añade que «la guía central suele ser manguetón»: preguntarle si cae en la división de la ventana o es otro perfil. (1) Guía central: el compacto la tomaba a 0 mm (`CGC`), un paño medía 0 y la línea quedaba sin importe (reproducido en producción, `260103`, `2O` + `COM009`). Ahora sin medida va al centro y hay casilla «Guía central desde dcha. (mm)»; el lado se deduce de las fórmulas (`CGC+CVD`) y falta contrastarlo, igual que el importe, con Productor. (2) Línea libre: existía como `VARIOS` pero escondida; botón «Línea libre». (3) En «¿Ha salido bien?» Enter ya no envía. (4) Aviso por correo de cada «No»: activo desde el 30/12 con `RESEND_API_KEY`, `AVISOS_EMAIL` y `AVISOS_FROM` en Render (clave Resend de IndoMatch, remitente `avisos@indomatchpadel.es`); la respuesta de prueba del `260103` es de Claude, no del titular. Desde el 30/12 avisa de todas las respuestas, también las «Sí». Guía para el operador: `Manual/GUIA-RAPIDA.md`.

28/12/2026, petición de Sergio · **Publicada la pregunta «¿Ha salido bien?» (PR #14, `e4e0137`, live en Render) y vista en producción.** Sale una vez por presupuesto, al pulsar `Emitir`, `Cerrar` o `Aceptar` en uno pendiente y con líneas (`Aceptar` se incluyó porque también cierra la ficha). Con «No» se piden «Qué ha salido mal» y «Cómo sería lo correcto»; quedan en `respuestas_operador` (migración `0047`, aplicada en Supabase antes de fusionar) y sobreviven al borrado del presupuesto. Escape deja la ficha abierta. Desviación deliberada: Productor no pregunta esto. En producción se probó con `Cerrar` y «No» en `260098`: queda una respuesta de prueba («PRUEBA CLAUDE 28-12, no revisar»). `Emitir` y `Aceptar` no se pulsaron en producción. **Para revisar lo que conteste el titular:** `node scripts/respuestas-operador.mjs` (solo lectura).

28/12/2026, decisión de Sergio · **`Aca. Acc.` pasa a la línea siguiente, como en Productor** (causa del Q6 de la ronda 2). Vale mientras se trabaja en el mismo presupuesto; al volver a abrirlo arranca en «Según acabado». `Cdad.`, ubicación, horas y PVP manual siguen reiniciándose. Queda sin decidir si el PDF deja de detallar las horas.

28/12/2026, ronda 4 cerrada y repaso para que el titular pruebe · **Medidas al milímetro y selectores de `Serie` y `Aca. Acc.` sin recortar, publicados con el PR #12 (`b1d57b7`, live en Render) y vistos en pantalla en producción (1234,5 x 1199,5 queda en 1235 x 1200).** Ronda 4: Productor en la 0017 (`260519`), Codex en producción (`260096` y su copia `260097`, de prueba). Coinciden al céntimo T4 (627,01), T6 (211,46) y T8 (201,55 y 429,24). T1, T2 y T9 solo difieren por la tarifa de mosquiteras, y **no es un fallo**: producción tiene los precios de la empresa activa, cargados el 25/12 ([contraste](paridad/CONTRASTE-PRODUCTOR-6-PRESUPUESTOS-2026-12-25.md#tarifa-74-precios-atrasados-en-producción)); la 0017 conserva los anteriores. Esto cierra también la diferencia de `PSM002` de las rondas 2 y 3. T7 (560,56 / 560,40): Productor lleva al milímetro el ancho y el alto tecleados; corregido con prueba que fallaba antes. Las medidas guardadas con decimales no cambian. Sustituye para lo tecleado en el diseñador la admisión de decimales de A4; las columnas siguen admitiéndolos y el recorrido web se actualizó. El PDF de `260096` carga en producción (4 páginas). Visto además en pantalla en producción (`260098`, «PRUEBA CLAUDE 28-12», de prueba) lo de la ronda 3: rejilla única de herraje, mosquitera delante del compacto, horas «/ ud.» en el PDF, cajón según el alto y `Cdad.` y horas que se reinician.

**Sin contrastar:** T3 (conjunto en L), T5 (tres en fila) y la línea duplicada de T8; hace falta Productor. **Decide Sergio:** si `Aca. Acc.` pasa a la línea siguiente como en Productor y si el PDF deja de detallar las horas.

27/12/2026, pruebas cruzadas, ronda 3 · **Seis casos comparados; cinco bases iguales al céntimo (S1 945,92, S2 279,69, S4 632,97, S5 352,25, S6 919,65). Arreglos publicados con el PR #11 (`e54d4f0`, desplegado el 27/12 a las 15:29 UTC; `/login` 200), sin ver en pantalla en producción.** Productor en la 0017 (`260518`); Codex en producción (`260095`, «PRUEBA CODEX R3», de prueba). S3 difiere en +17,83 (483,85 / 501,68) por la tarifa de `PSM002` en producción, la diferencia ya abierta en la ronda 2. El descuento de cabecera se calcula igual. Arreglado, con prueba que fallaba antes: la mosquitera va delante del compacto en la misma línea; el tapajuntas del conjunto ya no añade «EN TODO EL CONJUNTO»; `Opc.Herraje` junta en una rejilla las opciones de la serie y las del herraje (era el pendiente de las opciones 1 y 2; visto en local con `C2` `GMC400`); en el PDF las horas se rotulan «/ ud.», sale «Material / ud.» de los precios con mano de obra y una línea corta ya no se parte entre páginas. Las descripciones ya guardadas no cambian. `test`, `typecheck` y `check:architecture` en verde.

**Decide Sergio:** (a) la tarifa de compactos y mosquiteras; (b) si `Aca. Acc.` pasa a la línea siguiente como en Productor (hoy se reinicia a propósito); (c) si el PDF deja de detallar las horas, como el impreso de Productor.

**Siguiente:** la ronda 4, casos raros, ya escrita en el documento compartido; Codex la ejecuta en producción (de paso comprueba los arreglos) y después se compara en la 0017.

27/12/2026, pruebas cruzadas, ronda 2 · **Seis casos comparados; tres bases iguales al céntimo (Q1 565,46, Q4 429,07, Q5 377,64). Dos arreglos publicados con el PR #10 (`03959c3`, desplegado a las 14:21 UTC), sin ver en pantalla en producción; no repetir los casos.** Productor en la 0017 (`260517`, líneas grabadas y cabecera sin grabar); Codex en producción (`260094`, «PRUEBA CODEX R2», de prueba). Las descripciones coinciden salvo en Q1. Arreglado, con prueba que fallaba antes: la descripción escribe el motor del compacto, y el coste de cada pieza usa el acabado de la pieza y no el de la línea (una bisagra en `UNI` de una línea en `B` quedaba sin coste; el precio de venta no cambia, el coste de las líneas nuevas sí puede cambiar). `test`, `typecheck` y `check:architecture` en verde (`etl` en una base de pruebas recién creada: en la compartida falla al borrar tablas).

Diferencias de la ronda 2 sin cambio de código, Productor / Aluminior:

- **Q2, mosquitera, 307,78 / 327,41.** (a) Tarifa: producción tiene `PSM002` acabado `L` a 54,01 €/m² y las dos bases de Productor consultadas y la base de pruebas, a 42,36. Comparada la tarifa 1 entera (27.791 precios), solo difieren 25, todos más altos en producción: `COM009` (7, ×1,172) y `PSM001`, `PSM002`, `PSM003` (18, ×1,275). Origen sin averiguar y producción sin tocar: **lo decide Sergio**. (b) Vidrio 966,5 × 717,25: Productor factura 0,74 m² y Aluminior 0,73 (−0,88 € en dos paños). En los `VCG4` de la 0017, 34 combinaciones siguen la regla actual y 3 no; sin regla, abierto.
- **Q3, tapajuntas, 328,03 / 328,05.** Mismos materiales; redondeo por filas. Abierto.
- **Q6, bronce, 724,27 / 757,25.** Entrada distinta, no regla: Productor llevaba `Accesorios L` heredado de la línea anterior y «Según acabado» pone `UNI`. En la 0017 cambiar `Acabado` no cambia `Accesorios`. La regla actual se mantiene.

Sigue abierto de la ronda 1: las opciones de herraje 1 y 2 de `GMC400` no salen en Aluminior con la categoría «TODAS» (Codex lo confirmó). Visto por Codex y sin mirar: selectores de serie y accesorios recortados. PR #9 visto en producción: línea nueva `C2` con `COM005` y `GMG010`, 404,55 € sin aviso de `V1000`, con «SERIE 400 EUR» y «; Accionamiento: Recogedor»; quedó el presupuesto de prueba `260093`.

La ronda 3 está arriba.

27/12/2026, pruebas cruzadas Productor y Aluminior, ronda 1 · **Cinco casos, cinco bases iguales al céntimo (238,74 · 404,55 · 777,66 · 778,87 · 630,59); no repetirlos.** Productor en la 0017 (`260516`); Codex en producción desde Render (`260092`, «PRUEBA CODEX R1», de prueba), sin ver los precios; se coordinan en el documento de Drive «Conversation mode» (sin enlace aquí: el repositorio es público). Corregido y publicado con el PR #9 (`a74ea07`, desplegado a las 12:24 UTC): la descripción lleva el nombre de la serie y «; Accionamiento: Recogedor», y la junta `V1000` (marca «sin junquillos») deja de avisar, también en líneas ya guardadas; los demás artículos que faltan en el catálogo se siguen avisando. Las descripciones ya guardadas no cambian. `test`, `typecheck`, `check:architecture` y las comprobaciones de la PR en verde; **sin ver en pantalla en producción**.

Pendiente de la ronda 1, sin efecto en el importe: (a) Codex no vio marcadas las opciones de herraje 1 y 2 (catálogo: marcadas por defecto y visibles); mirarlo en pantalla; (b) Productor conserva compacto y guías de una línea a la siguiente y Aluminior no; (c) acabado de accesorios `UNI` en el diseñador de Productor, «Según acabado» en Aluminior; (d) selectores de serie y `Aca. Acc.` recortados en la pantalla de Codex.

27/12/2026, los tres puntos de la prueba de generación · **Publicados con el PR #8 (`f32d8d7`), desplegado a las 11:14 UTC.** El cajón propuesto sigue al alto y el elegido se respeta; el largo de unión se recalcula como en Productor (0017), sin cambio de importes; los desplegables de serie muestran `código · nombre`. Migración `0046` aplicada en Supabase (47 de 47, respaldo `supabase-antes-0046-20261227` restaurado sin diferencias) y 56 de 57 nombres cargados. Sin errores en los registros del servidor; **falta mirarlo en pantalla en producción** (la sesión de Chrome no estaba iniciada).

- **Líneas guardadas, sin tocar:** cajón distinto del propuesto en `260012` (línea 1), `260069` (línea 1) y `260088` (líneas 1 y 2). La del fallo es la línea 2 de `260088`; las demás parecen elegidas. Una línea con longitud de unión antigua la conserva.
- En la 0017 quedó un presupuesto de prueba vacío, `260515`.

Banco histórico repetido con este código: 758 de 876 líneas comprobables al céntimo (86,5 %); 704 de 1.580 no se pueden comprobar. No mide lo que la app propone al empezar de cero.

Sigue sin construir el banco de propuestas (nivel B del [método](paridad/METODO-COMPROBACION-GENERACION.md)).

27/12/2026, prueba de generación con cinco presupuestos · **Hecha en producción (`260087`-`260091`, «PRUEBA CIEGA 1» a «5»; son de prueba y siguen ahí).** Se dieron de alta con lo que dice el texto impreso de Productor y las horas de su lista de elementos, sin consultar el despiece hasta tener los cinco (quien los dio ya lo había visto antes: no es del todo ciega). Bases, Aluminior / Productor: `Nombre7` 1.563,80 / 1.755,32; `Nombre34` 2.031,96 / 1.999,51; `Nombre36` 1.237,84 / 1.237,84; `Nombre29` 2.452,27 / 2.412,69; `Nombre10` 1.385,27 / 1.828,23 (suma de líneas; la cabecera lleva un 15 %).

- **Datos que el impreso no trae o contradice:** vidrio mate o con argón (`Nombre7`: el texto dice Carglass y el presupuesto usa `VM48AGS4`, única diferencia; `Nombre34`: falta «argón»); horas de fabricación a mano en `Nombre10` (4, 4 y 6 h = 420 €; con ellas la balconera cuadra al céntimo); la pilastra dibujada en el fijo inferior de `Nombre29`, y la mosquitera que su texto anuncia y Productor no cobra.
- **Ya conocido:** tarifa nueva de `COM009` (+70,29 en `Nombre34` y +45,05 en `Nombre29`).
- **Fallo de quien tecleó:** en `Nombre10` «cuchillo» son fijos con forma inclinada y no se puso (22,96 €); en `Nombre29` se olvidaron al principio las 20 h de taller.
- **Fallo de la app, reproducido:** si se elige la persiana antes de escribir las medidas nuevas y luego se aplica todo junto, el cajón queda en 155 aunque el alto pida 185 (`aplicarBorrador` en `use-borradores-cerramiento.ts` excluye de `ajustarCajonesColumna` el elemento cuyo borrador trae `compacto`, y `compactoAlElegir` había usado el alto anterior). Ocurrió en la `1O` de `Nombre34`: cambia cremona, cerraderos y hoja.
- **A revisar, sin contrastar con Productor:** en `Nombre29` la unión derecha propuso 1360 de largo (el alto de la corredera) y no 1660; se corrigió a mano. El desplegable de serie solo muestra códigos.

Los tres puntos abiertos aquí están publicados (entrada de arriba). No se ha comprobado en `Nombre7`, `Nombre34`, `Nombre29` y `Nombre10` que Aluminior dé el importe de Productor al rehacerlos con los datos completos; lo respaldan las versiones `260054`, `260069`, `260077` y `260080`.

27/12/2026, cruce pieza a pieza de los 37 presupuestos · **Hecho en producción en solo lectura (`260050`-`260086`); no repetirlo.** Se comparó el despiece publicado con el de Productor (Excel del 24/12; `25_12`, con su PDF): artículos, metros de perfil, junta y junquillo, y número de accesorios y vidrios, sumados por presupuesto (no por elemento; los m² de vidrio y persiana no se comparan, Productor factura mínimos). **32 coinciden y 5 no:** `Nombre3`, la puerta `1OP1FL` de 1660×2465 está montada de otra forma (Productor: hoja `GM8783M` de unos 850×2100, dos pilastras y tres vidrios; app: hoja `GM8789M` de 1295×2379, una pilastra y dos vidrios; el importe solo difiere 0,23); `Nombre5`, una hoja abre a la izquierda y en Productor a la derecha; `Nombre13`, lo contrario; `Nombre17`, forma inclinada ya conocida; `Nombre19`, 0,5 m de barrotillo `BI`. Nada modificado en producción. Sergio decidió el 27/12 no corregir esas fichas: lo que importa es si la app genera bien un presupuesto. La prueba con solo los datos del operador está hecha (entrada de arriba).

27/12/2026, facturas F4 · **Publicada con el PR #7 (`639a690`), desplegada el 27/12 a las 07:49 UTC: anticipo facturado, línea `CAC` y línea añadida al pedido.** La 260225 y la 260232, hechas desde la interfaz, coinciden con Productor en base, IVA, total, recibido y vencimiento. Con anticipo facturado, las revisiones y copias del presupuesto no pasan a pedido, albarán ni factura. Migraciones `0044` y `0045` aplicadas en Supabase. **Siguiente:** generación de presupuestos (juntas y ventanas), por decisión de Sergio; F5 queda para después. Detalle: [contrato, apartado 13](paridad/CONTRATO-FACTURAS-2026-12-23.md#13-f4-anticipo-facturado-27122026).

26/12/2026, publicación de F3 y T10 a T13 · **Migración `0043_pedidos` aplicada en Supabase (44 de 44) y PR #6 fusionado en `main`.** Las notas «sin publicar» o «sin fusionar» de las entradas siguientes quedan superadas. Desplegado `f84438d` el 26/12/2026 a las 23:03 UTC y mirado sin crear documentos: sin errores en el servidor; pedidos, albaranes, facturas, presupuestos y el detalle del 260086 cargan. F4 ya está hecha en local (entrada de arriba). Detalle: T9 del [relevo](RELEVO-CODEX-2026-12-23.md).

26/12/2026, hojas con unión `U` o elemento invisible (T12) · **Hecho en local, rama `t10-cargos-adicionales`, en el PR #6 sin fusionar ni publicar.** Esos conjuntos no tenían hojas de producción («Material incompleto»); ahora las emiten, y un elemento al que le falte material sigue bloqueando. Sin cambios en importes, líneas guardadas ni migraciones. Visto en la interfaz (260007 y 260010). **Siguiente:** publicar F3, T10 y T11 cuando Sergio lo autorice (`0043` antes que el código). Detalle: T12 del [relevo](RELEVO-CODEX-2026-12-23.md).

26/12/2026, hojas de un conjunto con tapajuntas general (T13) · **Hecho en local, rama `t10-cargos-adicionales`, con commit y sin publicar.** Un conjunto con tapajuntas general no tenía hojas de producción («Producción no disponible»); ahora emite las piezas del tapajuntas con las medidas exteriores del contorno visible. Sin cambios en importes, líneas guardadas ni migraciones. Detalle: T13 del [relevo](RELEVO-CODEX-2026-12-23.md).

26/12/2026, cargos en el despiece y unión `Interior` · **Hechos en local, rama `t10-cargos-adicionales`, con commit y sin publicar.** En ventanas y conjuntos cada cargo adicional es una fila del despiece de su elemento, con acabado e importe, y pasa a las hojas de producción; no sale en la descripción ni en el impreso y el precio no cambia. Las uniones nuevas nacen `Interior`, como en Productor; las líneas guardadas no cambian. Visto en la interfaz con reapertura y 375 px. Sin migración nueva. Abierto: los artículos sueltos no tienen despiece en Aluminior; el bloqueo de hojas con unión `U` visto aquí se corrigió después (T12). Detalle: [ensayo §9](paridad/ENSAYO-T10-PRODUCTOR-0017.md) y T11 del [relevo](RELEVO-CODEX-2026-12-23.md).

26/12/2026, mejoras de la T11 (puntos 2 a 5) · **Hechas en local, rama `t10-cargos-adicionales`, con commit y sin publicar.** El aviso bajo el dibujo nombra el elemento pendiente y lo que le falta. La barra inferior del diseñador está en un módulo propio, sin cambiar el comportamiento. Las pruebas web van en dos órdenes, con base y sin base: 1.310 correctas. En el móvil cada cargo adicional es una ficha con todos sus campos, según el boceto aprobado por Sergio. Sin cambios en importes ni en líneas guardadas. El ensayo del conjunto en Productor (punto 1) se hizo el mismo día: mismos 555,29 €; sus dos diferencias están corregidas (entrada de arriba). No bloquea la publicación de F3 y T10. Detalle: T11 del [relevo](RELEVO-CODEX-2026-12-23.md).

26/12/2026, cargos en ventanas y conjuntos (T10, segunda parte) · **Hecha en local, rama `t10-cargos-adicionales`, con commit y sin publicar; pantalla aprobada por Sergio.** La pestaña `Cargos Adic.` del configurador guarda los cargos de cada elemento y los suma al precio por unidad. C2 a C5 del ensayo dan los importes de Productor (244,56, 310,73, 259,93 y 489,12 €), también al reabrir. Los cargos van dentro de la configuración del cerramiento: sin migración nueva. Con esto la T10 queda completa en local. **Siguiente:** publicar F3 y T10 cuando Sergio lo autorice (`0043` antes que el código); después, F4. Mejoras vistas por el camino: T11, en la entrada de arriba. Detalle: T10 del [relevo](RELEVO-CODEX-2026-12-23.md).

26/12/2026, artículos por metro y m² (T10, tercera parte) · **Hecha en local, rama `t10-cargos-adicionales`, con commit y sin publicar.** Los artículos sueltos por metro o m², y los cargos por m² o con mínimo o múltiplo en persianas y mosquiteras sueltas, se calculan con la regla de las ventanas (`importeFila`). A1 a A8 y B1 a B5 del ensayo dan los importes de Productor; B6 difiere 0,01 €. Se valoran ya sueltas las 17 persianas del catálogo: 15 minutos de montaje en `COM001` a `COM016`, 11 de ellas por analogía. Las líneas ya guardadas no cambian. Sin migración nueva. Lo que sigue está en la entrada de arriba. Detalle: T10 del [relevo](RELEVO-CODEX-2026-12-23.md).

26/12/2026, artículo o cargo sin precio (T10, cuarta parte) · **Hecha en local, rama `t10-cargos-adicionales`, con commit y sin publicar; pantalla aprobada por Sergio.** El aviso y el diálogo de cerramientos sirven también para las líneas de artículo y sus cargos. `En la tarifa N` solo se ofrece si lo que falta es un precio; si falta la regla, solo PVP manual de la línea. Visto en la interfaz con reapertura, Escape y 375 px. Sin migración nueva. Lo que sigue está en la entrada de arriba. Detalle: T10 del [relevo](RELEVO-CODEX-2026-12-23.md).

26/12/2026, cargos adicionales (T10, primera parte) · **Hecha en local, rama `t10-cargos-adicionales` (desde `f3-pedidos`), con commit y sin publicar.** Las persianas y mosquiteras sueltas calculan sus `Cargos Adic.` como Productor: la `COM005` de la 260227 da 462,09 € sin teclear los 41,82 € de la guía `GM653`, y la mosquitera de 938, 224,80 €. Los `VARIOS` (150,00 y 50,00) se escriben a mano, también en Productor. Las líneas ya guardadas no cambian de importe. Sin migración nueva. La cuarta parte está en la entrada de arriba. Detalle: T10 del [relevo](RELEVO-CODEX-2026-12-23.md).

26/12/2026, facturas F3 · **Hecha en local, rama `f3-pedidos`, commit `e6f468b`, sin publicar: pedido entre presupuesto y albarán.** Las facturas 260227 y 260228, hechas desde la interfaz, coinciden con Productor en base, IVA, total, recibido y vencimiento. La 260228 sale entera por cálculo. En la 260227 se teclearon el motor (150,00) y un cargo de 191,82 en la persiana; de ese cargo, 41,82 € son la guía `GM653`, que Productor calcula y Aluminior no sabe valorar como artículo suelto. Migración `0043` solo en las bases locales. **Siguiente:** revisar y publicar F3 cuando Sergio lo autorice (`0043` en Supabase antes que el código). La guía `GM653` ya se calcula como cargo (T10, entrada de arriba); en facturas sigue F4. Detalle y límites: [contrato, apartado 12](paridad/CONTRATO-FACTURAS-2026-12-23.md#12-f3-pedido-entre-presupuesto-y-albarán-26122026).

25/12/2026, facturas F2 · **Hecha y publicada el 26/12 (`763c2d5`): cobros a cuenta y vencimiento de factura.** La 260226, repetida desde la interfaz, coincide al céntimo con Productor: total 2.278,45, recibido 2.278,46 y vencimiento 05/12/2026 de −0,01. Sus dos líneas llevan PVP manual, así que no prueba el cálculo de ventanas. Migración `0042` aplicada en Supabase (43 de 43), con respaldo previo comprobado. En producción solo se ha mirado: no se creó ningún documento. F3 ya está hecha en local (entrada de arriba). Detalle, pruebas e hipótesis: [contrato, apartado 11](paridad/CONTRATO-FACTURAS-2026-12-23.md#11-f2-cobros-a-cuenta-y-vencimiento-25122026).

25/12/2026, contraste con Productor (última) · **Las 6 abiertas están explicadas y corregidas en producción; contraste cerrado.** Nombre32, 17 y cuatro líneas de Nombre20 eran PVP manual; Nombre3, tarifa de mosquiteras atrasada más cargo `VARIOS`; Nombre14 y 15, diseño específico. **En producción:** cargados los 74 precios que faltaban (`COM009`, `PSM001/002/003`; PVP y costes ya sin diferencias) y corregidas desde la pantalla Nombre32, 17, 20, 14 (`3HO` con cota 750), 15 (travesaño a 300 dentro de la hoja; base 1.088,83, igual que Productor) y la `1O` de Nombre3. **Código publicado (`92f8f1d`):** `Diseño específico` de estructuras con travesaño a cota fija (`3HO` y otras) y travesaño horizontal dentro de una hoja, ambos vistos en pantalla en producción. «Validación completa» de GitHub en verde, con PostgreSQL. «Recorrido web sintético» fallaba desde el 07/11 (`226f130`) por la prueba, no por la app; arreglado, ver la entrada siguiente. En Nombre3, las tres `PSM001` se crearon de nuevo con su cargo y se eliminaron las antiguas: base 7.269,78 (Productor, 7.269,55; los 0,23 son del conjunto, sin investigar). **Siguiente:** T3, entrega F2. Detalle: [contraste en Productor](paridad/CONTRASTE-PRODUCTOR-6-PRESUPUESTOS-2026-12-25.md#estado-de-las-fichas-en-producción-2512-noche).

25/12/2026, recorrido web sintético · **Arreglado y publicado en `main` (`2268abf`): 10 de 10 en escritorio y móvil, en local y en GitHub ([run 51857064846](https://github.com/Sergiom84/Aluminior/actions/runs/51857064846)).** Fallaba en `main` desde el 07/11 (`226f130`; última ejecución correcta, `e50625a`), no desde `085efb4`. Los seis fallos eran de `e2e/presupuestos.spec.ts`; no se halló defecto de la app ni se cambió su código. (1) Alta y copias: la prueba cortaba la primera acción de la pantalla, que desde `b477b57` es la consulta del número previsto, no el alta. (2) Medidas: `Acabado` existe también en la pestaña `Artículos`, oculta y desactivada, que no se envía. (3) Catálogo: desde `87476da` la prueba esperaba una ruta `/presupuestos/herraje` que la app nunca tuvo; las opciones van por acción de servidor. Además, la ficha se compila antes de medir, porque su primera compilación podía pasar de 15 s. Control negativo: ver [e2e/README.md](../e2e/README.md). «Validación completa» también en verde. Cerrado; no repetir.

25/12/2026, noche (su «siguiente» de las 6 abiertas ya está hecho, entrada de arriba) · **Los 37 presupuestos de la carpeta del titular están en producción creados desde la pantalla (`260050`-`260086`, nombre = nombre del fichero: `25_12`, `Nombre` … `Nombre36`). No volver a crearlos.** Sustituyen a las copias `260013`-`260049`, borradas desde la app tras comprobar en la base publicada que las 37 eran idénticas a su copia en cabecera, gastos, líneas, configuración, mano de obra y despiece pieza a pieza; base total 101.104,00 €. Las 12 fichas anteriores no se tocaron. El número ya no sigue el orden del nombre. `COM009` en `L` sigue en 92,48 €/m². **Fallo hallado, corregido y publicado en `main`:** al añadir una línea de cerramiento, `Cdad.`, `Ubicación` y las horas de la anterior seguían puestas; en `Nombre35` dos ventanas salieron por triplicado (corregidas con `Editar`). Prueba nueva `campos-alta.test.tsx`; web 1.187 en serie, tipos y arquitectura sin errores. 18 líneas avisan de que la junta `V1000` no está en el catálogo (previsto, como en Productor). **Siguiente:** ver ese arreglo en pantalla (no visto en producción) y las 6 abiertas (Nombre3, 14, 15, 17, 20 y 32; en Productor `260670`, `260659`, `260658`, `260656`, `260653` y `260641`) con Productor delante. Guía ficha por ficha para el portátil del titular: [contraste en Productor](paridad/CONTRASTE-PRODUCTOR-6-PRESUPUESTOS-2026-12-25.md). Los PDF originales y el informe privado siguen solo en `Desktop\aluminior` del equipo Windows de Sergio.

25/12/2026, noche (histórico, copias ya sustituidas) · **Los 37 presupuestos de la carpeta del titular están en producción (`260013`-`260049`, nombre = nombre del fichero: `25_12`, `Nombre` … `Nombre36`) y `COM009` en `L` queda en 92,48 en Supabase.** Autorizado por Sergio. Antes se comprobó que entre la base local y la de producción el único precio distinto era `COM009` `L` (36 de 75 líneas de conjunto salían más baratas en producción, todas por él). Copia en una sola transacción, con ensayo previo deshecho: 37 cabeceras, 101 líneas, 75 conjuntos y 6.974 filas de despiece; base total 101.104,00 € en ambas. Después, las 75 líneas de conjunto revaloradas con el catálogo de producción dan lo mismo que en local. Se copiaron los importes tal cual; las fichas no tienen cliente y figuran creadas por el usuario de QA local. **Publicado además `4e7dd97` (Render live): los importes de cuatro cifras llevan punto de millar. Web 1.181 pruebas en serie, tipos y arquitectura sin errores.

25/12/2026, tapajuntas de conjunto · **El diseñador pone el tapajuntas alrededor del conjunto entero (pestaña `Tapajuntas`, modelo y cuatro lados), además del de cada ventana. Código publicado en `main` el 25/12.** Sigue el contorno exterior (en L, 6 tramos y 6 escuadras), factura el largo exacto de cada tramo, no descuenta medida a los elementos y añade su nombre a la descripción del `GRUPO`. Se guarda como un elemento más (`tapajuntas-conjunto`), sin migración. Nombre20: la línea pasa de 497,14 a 515,10 € (Productor 515,01; +0,09 porque Productor corta 20 mm menos los dos tramos del escalón) y la base a 10.815,44 €. Regla contrastada con los documentos antiguos 801, 830 y 959 de la 0016; **no explica el 823** (`GMT001` en L de 1301×2100: Productor cobró 35,21 € por cuatro tramos de 2.160 y uno de 1.060; la app daría unos 25 €). Pruebas: core 1.285 y web 1.181 (6 de base de datos fallaron en paralelo por interbloqueo y espera de 5 s; sus cuatro archivos pasan en serie), tipos y arquitectura sin errores. Visto en `web-local-real` en escritorio y 375 px; PDF 200. Copia previa de la base: `output/qa-presupuestos-20261225/antes-tapajuntas-conjunto.dump`. **Siguiente:** el de la cuarta pasada (6 abiertas con Productor delante) y preguntar por el 823.

25/12/2026, cuarta pasada de auditoría · **Quedan 6 presupuestos abiertos; Nombre11, 28 y 29 cerrados en esta pasada (Nombre2, 5 y 8 ya estaban a menos de 1 €). Correcciones de fichas solo en la base local; código publicado en `main` el 25/12.** La causa principal no era el motor: había persianas cargadas como líneas `COM009` sueltas que en Productor van dentro del conjunto, así que no descontaban el cajón. Se corrigieron Nombre3, 11, 14, 20, 28 y 29 con el servicio de edición de la app (13 líneas sueltas retiradas, 114 → 101) y se releyeron en pantalla. Además: el alto de cajón (155 o 185) sale de la medida de corte del despiece y no de la descripción; Nombre14 tenía cambiados los minutos de colocación de sus dos grupos; Nombre20 necesitaba travesaños en dos fijos (grupos al céntimo) y un fijo lateral de unos 940 mm (estimado por cortes). Estado de las 37: 19 iguales al céntimo, Nombre25 igual con PVP manual, 7 explicadas solo por la tarifa `COM009`, 4 a menos de 1 € y 6 abiertas. **Abiertas:** Nombre3 (tres `PSM001` sueltas con cargo sin precio exportado y 19,51 en una `1O`), Nombre14 (6,24 de herraje del `3HO`), Nombre15 (diseño con travesaño y apertura exterior), Nombre17 (forma curva o inclinada), Nombre20 (4 líneas cuyo precio de origen lleva mucho menos recargo sobre coste que el resto, indicio de precio retocado) y Nombre32 (probable PVP manual). El límite del tapajuntas solo por ventana observado aquí quedó resuelto el mismo día (entrada de arriba). Sin cambios de código ni de tarifa; no se repitieron las pruebas automáticas. Productor no está en este equipo. **Siguiente:** con Productor delante, leer las 6 abiertas (precio tecleado o no, diseño y mano de apertura). Detalle por presupuesto en el Excel y el Markdown privados de `Desktop\aluminior`.

25/12/2026, segunda pasada de auditoría (histórico, sustituida por la cuarta) · **21 diferencias investigadas individualmente, 37 fichas y 114 líneas reabiertas por Computer Use, sin commit ni publicar.** Se corrigieron siete fichas existentes con evidencia documental (cajón, solapas, serie y cotas, comisión y herraje/barrotillos). Se implementó el tipo de pareja practicable 7 del catálogo para que Diseño específico pueda abrir 2FL; el diseño inicial reproduce el despiece agregado y el valor de catálogo. Nombre19 conserva la apertura oscilobatiente derecha acreditada por contraste de tipos 7/8/9 y todas las cantidades coinciden; la diferencia completa procede de la tarifa COM009 modificada el 17/12. También queda explicada íntegramente por esa tarifa en Nombre12, Nombre33 y Nombre34. Nombre5 tiene comisión 10% aplicada a las líneas automáticas en una transacción puntual de QA, con cabecera bloqueada y precio manual intacto; verificada por interfaz. Pendiente observación de la edición de comisión sobre líneas valoradas en Productor. Nombre25: servicio ML devuelve sin valorar con ambas medidas de origen (1.000/6.400); 7/7 ventas ML sueltas de la exportación histórica tienen PVP manual y la tarifa plana no explica el precio original. No afirmar cálculo automático. Se mantienen 15 coincidencias, 1 manual y 21 diferencias, cuatro íntegramente tarifarias y otras 17 con residuo por resolver. Evidencias y cifras por caso en el Excel/MD privado actualizado en `Desktop\aluminior`. Pruebas: core 1.277, db 56, etl 115 (1 omitida), web 1.179 en serie; tipos y arquitectura sin errores. Diseño específico 2FL comprobado escritorio y móvil. Base `aluminior_real_test` conserva 37/114 y respaldo previo intacto; COM009 L 92,48. **Siguiente del recorrido:** obtener de Productor los diseños/cotas, opciones y precios de las 17 diferencias residuales, el dato comercial de ML de Nombre25 y confirmar la operación de comisión en documentos valorados. Mantener el soporte del tipo 7 y las cotas y solapas ya acreditadas. Sin Productor en vivo; T3 y demás tareas conservan su propio orden.

25/12/2026, primera pasada del recorrido de operador (histórico, sustituido por la segunda pasada) · **37 presupuestos de diciembre comprobados por Computer Use, base local; cambios sin commit ni publicar.** Se crearon 36 fichas `Nombre`–`Nombre36` y se verificó la previa `Prueba 25_12`. Listado 37, 114 líneas guardadas, todas con total válido tras registrar explícitamente un PVP manual de referencia. Resultado económico: 15 bases iguales al céntimo sin forzar el artículo ML, 21 con diferencias y 1 igual por precio manual de origen, cuyo cálculo automático sigue abierto. Los 37 PDF son informes de coste; el Excel fuente aporta 244 filas de 36 documentos (`260637`–`260672`), sin posiciones completas, cotas ni opciones de diseño. Se conservan las diferencias en `C:\Users\sergi\Desktop\aluminior\Comparativa-presupuestos-25-12.xlsx` y `Incidencias-presupuestos-25-12.md` (privados, fuera de Git). Cambios verificados: valoración de compactos con medios milímetros, revaloración explícita de artículos pendientes sin duplicarlos, PVP manual marcado en artículo pendiente, carga VARIOS para mosquiteras sueltas, edición de descuento de cabecera con recálculo y botón de Diseño específico deshabilitado cuando no se admite. Se corrigieron asimismo diseños, huecos, posición de fijos y cargos manuales por la interfaz, usando el despiece aportado. La tarifa histórica COM009 anterior al 17/12 explica varias diferencias; mantener la tarifa actual. La segunda pasada actualiza los siguientes pasos de este recorrido. La base efímera `aluminior_real_test`, servidor local puerto 3002, contiene las fichas y se reinició sin pérdida; no detener/recrear el contenedor. Respaldo privado de la copia local en `output/qa-presupuestos-20261225/aluminior-qa-37-20261225.dump`; índice de restauración comprobado. Pruebas: core 1.276, web 1.179 (en serie), tipos y arquitectura sin errores. No se comparó la interfaz original en vivo. Este recorrido no sustituye la investigación previa de T3 y las demás tareas del roadmap.

25/12/2026, mediodía · **`Aceptar` pregunta `Con factura` o `Sin factura`, con commit local; sin publicar.** Pedido por Sergio. Es una anotación que se ve en la cabecera de la ficha: no cambia IVA, total ni estado, y no sale en el PDF ni en el listado. Tabla nueva `presupuestos_facturacion` (migración `0041`; sin ella `Aceptar` actúa como antes). `0041` **aplicada en Supabase el 25/12** con autorización de Sergio (42 migraciones, tabla vacía con RLS; la web publicada aún no la usa). Para revertir: borrar la tabla y su fila en `drizzle.__drizzle_migrations`. **Falta solo `git push`** (commits `7532862`, `0a2459c` y los anteriores); el último commit no debe llevar `[skip render]`. Comprobado en escritorio y móvil; el banner de artículos que faltan, también en móvil. La línea de prueba queda con acabado general `K`, todo en madera como el desglose, y sigue en 1.779,44 €. Contraste de los 231 `GRUPO` con y sin el arreglo del cajón (con `COM009` a 78,91): 156 iguales al céntimo de 186 con precio en ambos casos; el banco no transmite el acabado por elemento y no mide ese caso. Pruebas: db 56 y 225 de web en serie (en paralelo hubo interbloqueos y tiempos agotados en la integración); tipos y arquitectura sin errores.

25/12/2026, mañana · **Acabado del cajón por elemento y alta de artículos que faltan, con commit local; sin publicar.** Desglose de Productor del 260673 del 25/12 (tres `C2` en `GMC400`, madera, con `COM005`): las 18 cantidades coincidían y faltaban 291,36 €, porque el cajón se valoraba en `L` (general de la línea, 78,91 €/m²) y no en `K` (acabado de cada elemento, 143,66). Corregido en `compacto-cerramiento.ts` (también el tapajuntas); la línea de prueba local, guardada de nuevo, da 1.779,44 € de base, igual que Productor. **Producción tiene el fallo** hasta publicar, y las líneas guardadas conservan su importe hasta reabrirlas. Nuevo banner «falta … en el catálogo» con `Añadir elemento` (código, nombre, familia, unidad y precio), que da de alta y revalora la línea (`_lib/articulos-faltantes/`); desviación decidida por Sergio. `V1000` es el marcador de Productor sin artículo: su desglose no lo cobra, así que darle precio separa el importe del de Productor. Pruebas: core 1.275 y las 147 de cerramientos, precios, altas y ficha en web; tipos y arquitectura sin errores. **Pendiente:** un artículo creado desde la ficha de Artículos no recibe la marca de precio en tabla y deja sin importe la línea que lo use.

25/12/2026 · Lo del 24/12 que abajo figura como «sin commit» está en tres commits locales de `main` (`4bb0c4f`, `00d91a8`, `6d9ea4f`), **sin publicar ni desplegar**. Tipos, arquitectura y pruebas de core (1.274), db (56) y etl (115) sin fallos; en la web pasaron 1.162 de 1.163 y un fichero no arrancó, y los dos ficheros afectados pasan al repetirlos.

24/12/2026, cierre · **Desviaciones frente a Productor, local, sin commit ni publicar.** Encargo de Sergio: que todo genere los mismos presupuestos. Reglas nuevas demostradas: medio céntimo, comisión entre 99,99, comisión en mosquiteras y persianas sueltas, `COM005`/`COM009` sueltas con montaje, lado del vidrio en milímetros enteros y `Tipo de unión` exterior/interior y, por decisión de Sergio, la hoja de una corredera sin cobrar y con aviso cuando el vidrio no cabe en ella (`134` de Productor). Ventanas sueltas iguales: 619 de 660 (antes 593); conjuntos dibujados: 142 de 168 (antes 119); diseños propios: 127 de 147. Corregidos además la unión vertical (871, 1116, 1184), el herraje por tramo de medida (1319) y el del travesaño de hoja (1160, 1198, 1376). Reparto del despunte de cabecera demostrado con datos guardados, sin aplicar. Entregada a Sergio la [hoja de pruebas en Productor](../Manual/PRUEBAS-PRODUCTOR-2026-12-24.html), pendiente de resultado. **Siguiente:** aplicar ese reparto; luego, que el banco transmita mosquiteras, acabados, horas y familias adicionales, y después `GM4735` y `GM231`; apartado «Instrucciones para corregir lo que queda». Detalle: [desviaciones](paridad/DESVIACIONES-PRODUCTOR-2026-12-24.md).

24/12/2026, noche · **Tarifa contrastada con las ventas de 2026** (Excel y 36 PDF de Sergio), sin cambios de código ni en producción. La tarifa reproduce al céntimo 2.255 elementos vendidos desde el 27/01 y el motor, 593 de 627 líneas sueltas. Solo hay un precio desfasado demostrado: `COM009` en `L`, 78,91 → 92,48 €/m² desde el 17/12, por margen y no por coste. Con él, 10 de 12 ventanas de diciembre salen iguales (antes ninguna). La base local se había vaciado al cerrarse Docker (incluidos los presupuestos de prueba): recargada con el catálogo del 13/11 y el precio nuevo. Detalle y avisos de Productor que dejan piezas sin cobrar: [contraste](paridad/CONTRASTE-TARIFA-VENTAS-2026-12-24.md). **Siguiente en precios:** autorización para poner 92,48 en producción y exportar `ArticulosPVP` de la copia del 24/12.

24/12/2026 · **Publicado:** `0ad2f53` live en Render y `estructura_union_series` cargada en Supabase (173 filas, 37 uniones). **Fallos detectados por el titular en el configurador, corregidos y recorridos en local** (`web-local-real`, presupuesto nuevo con dos `GRUPO`):

- **Salto al presupuesto:** Intro en Ubicación, Vidrio, Cdad. u horas guardaba la línea a medias y vaciaba el configurador. Ahora la línea solo se guarda con su botón, en alta y en edición; dentro del panel, Intro aplica el cambio al elemento.
- **Cambios por elemento:** `Materiales propios del elemento` siempre a la vista con varios elementos (estaba en un desplegable cerrado). Los campos de abajo pasan a llamarse `Serie general`, `Vidrio general` y `Acabado general`. `Actualizar a todos` se separa de `Actualizar` y va con las acciones. Comprobado: dos `C2` con `V4124` y `V412GS4`, 585,45 €.
- **Complementos:** elegir compacto, mosquitera, tapajuntas o tubo deja el cambio pendiente, con `Aplicar` en su fila; `Quitar …` los retira sin tocar la ventana. `Eliminar elemento` nombra la estructura y ofrece quitar solo el complemento.
- **Avisos centrados** para lo que falta, los rechazos del servidor y las líneas guardadas sin importe. Antes de guardar se avisa del elemento cuya serie no sirve a su modelo (corredera con `GMA350`); se puede guardar sin importe.
- **`Editar`** pasa a la primera celda, lejos de `Eliminar`. El editor ocupa el ancho visible: antes quedaba cortado por la derecha. En móvil los desplegables del panel ya no se salen.
- **Uniones por serie:** se importa `EstructurasSeriesAsoc` (173 pares, 37 uniones) y se ofrecen las de las series de los dos elementos contiguos. Exigir ambas series es **hipótesis**: los 231 `GRUPO` del banco solo usan uniones sin límite (555 de 555).

**Comparación con el 260673 de Productor (24/12), local, sin commit ni publicar.** Tres `2O` de 1.200 × 1.200, dos arriba con `COM009` y una debajo de la derecha. Productor da base 2.505,00 € y Aluminior daba 2.359,28 €. Montado de nuevo en `web-local-real` (260005 local):

- **Resultado:** 2.505,00 € de base y 3.031,05 € de total, iguales a Productor al céntimo, con las tres ventanas a 1.200 × 1.200 y sin medidas escritas a mano.
- **Persiana sobre una columna:** con una pieza colgada debajo, la persiana mide toda la columna y el cajón se propone por ese alto. Si además toca un tubo de unión lateral (40 o 60 mm), descuenta el cajón: 2.400 − 185 = 2.215. Sergio confirma que Productor lo corrige solo al añadir las uniones. En la 0016 acierta la altura en 26 de 29 compactos con pieza colgada; queda sin explicar la segunda columna de 1339 (`columna-compacto.ts`).
- **Ancho con uniones verticales:** la unión recorta las dos piezas que une y todo lo que cuelga de ellas (1.200 → 1.170 en la ventana de abajo). En la 0016 acierta 681 de 784 anchos (antes 675). El tubo horizontal se corta al ancho ya recortado (`medidas-uniones.ts`). Desviación deliberada: dos uniones alineadas en el mismo lado descuentan una sola vez; Productor las suma en 775 y la fila de abajo queda 30 mm corta.
- Las líneas ya guardadas conservan su importe y su cajón hasta que se editen. Un cajón elegido a mano se respeta.
- **`Altura total (mm)`** en el compacto: vacía, usa la automática; escrita, manda.
- **Precio de `COM009`:** acabado `L`, tarifa 1, de 78,91 a 92,48 €/m² (marcado `de_usuario`: la recarga del catálogo no lo pisa), autorizado por Sergio el 24/12. **Aplicado en producción el 25/12** (entrada de arriba). Los demás acabados siguen sin confirmar ([contraste con ventas](paridad/CONTRASTE-TARIFA-VENTAS-2026-12-24.md)).
- **Más usadas primero:** petición de Sergio. Dentro de cada familia, ventanas y mosquiteras salen por número de usos en los presupuestos guardados del taller y después por código (`_lib/catalogo-diseno/usos.ts`). Las familias no cambian de orden; al buscar por código se mantiene el orden por código. Es una desviación decidida respecto a Productor.

**Avisos de la línea, local, sin commit ni publicar:** se traducen al mostrarlos (`avisos-legibles.ts`): «El precio no incluye la junta V1000: no está en el catálogo.», nombrando el elemento si no afecta a todos. El texto guardado y los importes no cambian. El PDF conserva «Pendiente de revisión técnica.».

**Perfiles por familia, local, sin commit ni publicar:** cada ventana ofrece solo las series de su tipo (`packages/core/src/series/tipo-perfil.ts`, aplicado en `leer-series-validas.ts`). La regla es `Estructuras.TipoPerf` = `Conjuntos.TipoPerf`: reproduce las listas de Productor capturadas por Sergio en seis familias (31 correderas, 20 practicables) y la cumplen las 1.771 líneas vendidas con ambos datos. Se mantiene además el filtro anterior: no se ofrecen las series sin perfiles para ese modelo o vidrio, así que `C2` muestra 24 de las 31. Cuatro líneas vendidas usaron una serie que ese filtro anterior oculta (`C3C` con `GMC400`, dos; `PCM1D` y `PCM1I` con `GMPC135ME`). Si ninguna de su tipo resuelve el modelo (`1E`, `2E` y otros 44) se ofrecen todas las de su tipo, como Productor, y la línea queda sin importe con aviso. Recorrido en local, escritorio y móvil: C2 + abatible + C2 con medidas, perfil y acabado distintos, guardados y descritos por ventana.

**Eliminar la primera ventana y salto de ancho a alto, local, sin commit ni publicar:** petición de Sergio. Al eliminar la primera, la siguiente ocupa su sitio y las demás se cuelgan de ella (`eliminar-modulo.ts`); las uniones que cambian de piezas quedan sin configurar. Con una sola ventana el botón sigue desactivado. El ancho pasa al alto al teclear la cuarta cifra o con Intro. Probado en local con C2 + C2FI.

**Siguiente paso, perfiles sin filtro:** Sergio aportará capturas de Productor. Sin `TipoPerf` y por tanto sin filtro por tipo: compactos (100), mosquiteras (101), tapajuntas (102), barandillas (008), bandejas/alargaderas (106), condensaciones (107), barrotes (111), tubos/ángulos (112), mamparas (113) y el modelo `BASTIDOR` de fijos corredera. Uniones (103) tampoco lo tienen, pero 37 de 52 ya se limitan por serie con `estructura_union_series`. Sin modelos en catálogo: 104, 105, 108, 109 y 110. Filtran por el dato, sin captura que lo contraste: 005, 006, 007, 009, 010, 012 a 019 y 021. Los avisos legibles, este filtro, los cambios de eliminar y ancho, la persiana sobre columna y el orden por uso siguen en el árbol de trabajo de `main`, sin commit: no descartarlos.

**Pendiente:** recorrerlo con sesión en producción; decidir si se filtran los tapajuntas (`GMT001`–`GMT023` tienen lista de series en Productor, pero no hay tabla: exige migración; compactos y mosquiteras no tienen límite) y aclarar con el titular qué llama «cajeados». Sin comparación con Productor en pantalla.

23/12/2026, cierre · Local, misma rama, con commit local; sin publicar ni desplegar. **T3, entrega F1, hecha:** albarán desde presupuesto completo y factura desde albarán. Las facturas 260224, 260229, 260230, 260231 y 260233 salen desde la interfaz con la misma base, IVA y total que Productor, con un cliente ficticio. Solo una ventana sale por cálculo (`C2` del 260617, 512,31 €); el `GRUPO` del 260384 necesita un PVP manual que Productor no lleva (cálculo 2.120,73 €, Productor 2.113,10 €), la `3HO` del 260559 lo lleva también en Productor y el resto son `VARIOS` tecleados. Migración `0040` aplicada solo en las bases locales al cierre del 23/12 (actualización 24/12/2026: código `f7f82e5` live en Render y `0040` aplicada en Supabase, 41 migraciones, cuatro tablas con RLS; falta probar F1 en producción). Detalle, hipótesis y límites: [contrato, apartado 10](paridad/CONTRATO-FACTURAS-2026-12-23.md). Pruebas: core 1.234, db 56; web 1.130 de 1.135 en la pasada completa: las 5 restantes superaron el límite de 5 s y pasan al repetir sus ficheros solos. Tipos y arquitectura sin errores. **Siguiente:** T3, entrega F2 (cobros a cuenta y vencimiento).

23/12/2026, noche · Local, misma rama, sin commit, publicar ni desplegar. **T1 hecha:** las dos `03V` inclinadas del 260663 salen por cálculo desde la interfaz, 547,00 € y 637,90 €, sin PVP manual; el presupuesto mantiene base 1.554,00 € y total 1.880,34 €. De los diez presupuestos, **siete son ya automáticos** y tres conservan PVP manual en alguna línea: 260665, 260668 y 260671. `Diseño específico` tiene el nodo `Marco` con `Curvas y Formas`: recta o inclinada a un lado, con su dibujo en el diseñador, la miniatura y el PDF. Contraste de diseños: 581 pares idénticos de 1.017 (antes 567). Regla, límites y diferencias que quedan: [lado inclinado](paridad/EVIDENCIA-LADO-INCLINADO-2026-12-23.md). **T2 aprobada por Sergio:** [contrato de facturas](paridad/CONTRATO-FACTURAS-2026-12-23.md), con 233 facturas analizadas: la factura nace de un albarán y hay dos clases de anticipo. Pruebas: core 1.215, web 1.124; tipos y arquitectura sin errores. La F1 de T3 se hizo después: entrada de arriba.

23/12/2026, tarde · Local, en la rama `fix/diez-presupuestos-diciembre-2026`, sin publicar ni desplegar. **Los diez últimos presupuestos de Productor (260663–260672) están en `aluminior_real_test` (260001–260010) con la misma base, IVA y total al céntimo**, creados desde la interfaz salvo el cerramiento del 260672 (servicio de alta). Seis salen por cálculo automático (260664, 260666, 260667, 260669, 260670 y 260672); cuatro llevan PVP manual en algún cerramiento: 260663 (dos `03V` con lados inclinados que el diseñador no admite), 260665 (una línea, 745,82 € frente a 744,97 €), 260668 (cuatro líneas, 0,01–0,04 € cada una) y 260671 (364,80 € frente a 364,82 €). Tabla y detalle privado en `export_datos/revision-231226/REVISION.md`. Cambios:
- **Puertas en `Diseño específico`:** abrirlo convertía el marco `PTA`, el travesaño y la hoja de puerta en los de ventana, con otro precio y sin aviso (21,13 € menos en el 260670). El generador admite ahora marco `PTA`, travesaño de puerta (`17M`) y hojas 43, 44, 58 y pareja 26: de 1.017 pares árbol/plantilla, las idénticas a Productor pasan de 496 a 567, y solo un documento difiere (el resto son plantillas de catálogo). El catálogo compara cada diseño sembrado con su despiece y, si no lo reproduce, no ofrece editarlo. Los diseños de puerta guardados antes conservan el marco de ventana: hay que pulsar `Restablecer catálogo` y rehacerlos.
- **PVP manual al editar un cerramiento** (antes solo en el alta): se pone, se conserva y se quita; la línea que lo lleva se puede volver a guardar.
- **Mosquitera montada en la ventana** (familia 101, `PSM001`) como complemento del elemento, con el acabado de la ventana. El orden de su texto en la descripción es hipótesis.
- **`Aca. Acc.` vacío:** `L` solo con un módulo en blanco; en los demás casos, `UNI`.
- **`Diseño específico`** escribe `FI`/`FS` en la línea y parte de la cota lateral ya tecleada.
- Descuento general, `COM017` por m², `VARIOS` con descripción y notas de cantidad cero.

Sin regla, no se han tocado: medida del vidrio de la 260665, redondeo de `GM307` en la 260671 y edición de comisión del 260668 sobre líneas valoradas. (La comisión de origen ya se aplicó en la ficha QA en la segunda pasada, con un residuo pendiente del grupo. Los marcos inclinados y el contrato de facturas se resolvieron después.) Sin comparar: el aspecto del PDF con el impreso de Productor. Tareas y mensaje de continuación: [relevo a Codex](RELEVO-CODEX-2026-12-23.md).

23/12/2026 · Ensayo local, sin desplegar. La composición v3 admite el tubo superior GMTUB60X60 de familia 112 sin compacto. El alto del hueco incluye el tubo y las uniones conservan su longitud. El formulario Artículos admite una descripción propia en VARIOS y cantidad cero solo para una nota sin medidas ni precio. Comprobados alta, reapertura y recálculo de un conjunto de dos fijos y una ventana con diseño propio en el fijo derecho. Se usó el servicio de alta para cargar la geometría y el navegador para las líneas libres y la reedición. Quedan la descripción comercial de la serie, el dibujo del tubo y la comparación impresa. Evidencia privada en `export_datos/revision-231226/REVISION.md`. El banco genérico todavía no traduce el tubo ni el elemento invisible en estos casos.

22/11/2026, publicado (`972a4bb`, live en Render) y verificado en el navegador interno: en el presupuesto `260002` (`260472`) se abrió la línea `GRUPO`, la pestaña `Opc.Herraje` ofrecía solo `ELEGANTPVC` y `HU529` (el caso del bug) y «Guardar cambios» pasó la línea de `2.848,06 €` a `2.921,29 €` (262 piezas en vez de 240), como el PDF de Productor; el total del presupuesto sube de `15.768,01 €` a `15.945,22 €` (+146,46 € de base). Quedan `260001` y `260004` sin valorar (causas ya conocidas).

22/11/2026, herraje del `2OFI` en `GRUPO` (−73,23 €): arreglo y medición, antes de publicar. Causa medida en el catálogo de la copia del 13/11 con `caso-03038` (`260472`, esperado `2.921,29 €`): con las opciones por defecto el motor ya coincide; con una selección que solo trae `ELEGANTPVC` y `HU529` (lo que envía la pestaña `Opc.Herraje` tras abrirla, que ofrece los conjuntos de una sola estructura) sale `2.848,06 €`, porque `seleccionGuardada` dejaba `HU532` (conjunto del `2OFI`) entero desmarcado. Productor no guarda opciones por elemento en el `GRUPO`. Arreglo en `valorar-con-catalogo.ts`: si el formulario marcó otros conjuntos pero de uno ninguna, ese conjunto usa el catálogo; una selección vacía sigue significando «nada marcado». Con el arreglo la misma variante da `2.921,29 €`. Límite: desmarcar por completo un conjunto mientras otro conserva marcas es indistinguible de no haberlo ofrecido. Prueba nueva `seleccion-guardada.test.ts` (4); sin el arreglo falla 1, y mi primera versión, sin distinguir la selección vacía, tumbó 2 pruebas de integración existentes (conservadas). Estructuras 257 pruebas, tipos y arquitectura limpios. Siguen sin regla `1O+1F+1O` con dos travesaños `VI` (−5,93 €) y `PSM004` fuera de tabla. Observación en Productor: su 0016 tiene solo 439 presupuestos (hasta `260417`), no los de `Anterior.mdb`; el presupuesto de pruebas `260418` («PRUEBA CLAUDE», creado a mano el 22/11) está vacío. Productor responde con retraso y pierde pulsaciones: montar un `GRUPO` por visión no resultó fiable.

18/11/2026, «Actualizar todas las uniones» y color de la unión: el panel de unión tiene el botón (con más de una unión). Aplica el borrador de la unión y copia su código, con el grosor de catálogo, y sus dos acabados a todas las demás; cada unión conserva su longitud y su serie (el panel de unión de Productor no tiene serie). Lo de copiar acabados y no longitud es hipótesis; lo observado es que todas las juntas cambian de código (fase-4/01). El color de la unión **no** va a la descripción del `GRUPO`: Productor lo escribe solo en la fila hija (`Lin 406280`, «(PS) ESQUINERO PARA COMPACTO … EN COLOR L. BLANCO»), y ninguna de las 176 descripciones de `GRUPO` de `Anterior.mdb` nombra una unión; queda cerrado como «no procede». Pruebas: core 1176, db 56, etl 115, web 1088; control negativo con la copia anulada: caen 3 de 4 en core y 1 en web. Siguiente: herraje por conjunto en `GRUPO` (−73,23 € del `2OFI`), `1O+1F+1O` con dos travesaños `VI` (−5,93 €) y `PSM004` fuera de tabla a 0 € con aviso.

18/11/2026, publicado y verificado en Render (`d407051`, live): en el mirador `260005` se eligió en el panel de la «Unión 6» (segunda `PSU006`) `Acabado` = `L · L. BLANCO`, «Actualizar» y «Guardar cambios». La línea pasa de `6.029,16 €` a `6.312,00 €` y el presupuesto a base `6.312,00 €` + IVA `1.325,52 €` = `7.637,52 €`, igual que el PDF de Productor (`260289`). El aviso guardado de la línea queda en una sola nota de `PSESQCOM` en `VS` y la franja dice «PSESQCOM a 0 € (sin precio en VS)». Tests antes de publicar: core 1172, db 56, etl 115 (1 omitida), web 1086; typecheck y arquitectura sin errores. Las líneas guardadas antes del deploy conservan el aviso antiguo hasta que se reabran y guarden (visto en la `1OFI` de `260001`: sigue diciendo «vidrio de 28 mm por encima del rango»). Mejora Después: el listado y las líneas formatean con `Intl` `es-ES`, que no agrupa miles en cifras de cuatro dígitos («7637,52 €» junto a «15.768,01 €»); Productor imprime «6.312,00». Siguiente (los dos primeros, hechos arriba): color de la unión en la descripción del `GRUPO`, «Actualizar todas las uniones», herraje por conjunto en `GRUPO` (−73,23 € del `2OFI`), `1O+1F+1O` con dos travesaños `VI` (−5,93 €) y `PSM004` fuera de tabla a 0 € con aviso. `GM487`/`GM492` sigue cerrada sin regla ([causas cerradas](paridad/CAUSAS-CERRADAS.md)).

18/11/2026, acabado por elemento y avisos (publicado en la entrada de arriba): cada módulo y cada unión de un `GRUPO` admiten su propio `Acabado` y `Acabado2` (accesorios); vacío hereda el de la línea, y los snapshots antiguos valoran igual. Prueba con el catálogo real de Render, en solo lectura: el mirador `260289` con la segunda `PSU006` en `L` da `6.312,00 €` al céntimo y cada elemento coincide con `nDoc 1083` (`1OFI` 870,09 = 575,70 + cajón 294,39; `2OFI` 1.442,72 = 915,24 + 527,48; `PSU006` VS 5,00 y L 287,84; `PSU001` 73,54). Control negativo: con el acabado de la línea en todos los orígenes caen 5 pruebas. El aviso visible de la línea ya no lleva los diagnósticos de coste de compra ni el «vidrio de 28 mm por encima del rango», y agrupa el mismo texto de varios elementos; la franja de piezas sin PVP dice «a 0 €» en una línea ya valorada y no abre sola la ventana. Pendiente (QA en navegador ya hecha arriba): color de la unión en la descripción del `GRUPO` (Productor lo escribe en la fila de la `PSU006`), «Actualizar todas las uniones».

18/11/2026, publicado y verificado en Render (`aa9bec4`, live 17:09): el mirador `260005` (PDF `260289`), reabierto y guardado sin cambios, pasa de «sin valorar» a `6.029,16 €` (PSESQCOM en VS a 0 € con aviso) y el registro `[valoracion]` sale en los logs. Productor (`nDoc 1083`) da `6.312,00 €`: la diferencia, `−282,84 €`, es exactamente la segunda `PSU006`, que el operador puso en acabado `L` (`287,84 €`) frente a `5,00 €` en `VS`. Falta acabado por unión. El herraje del `2OFI` no afectó porque no se abrió `Opc.Herraje`; el fallo solo salta al abrir esa pestaña en un `GRUPO` con conjuntos distintos (`seleccionGuardada`). Siguiente (acabado por unión y avisos ya hechos, entrada de arriba): herraje por conjunto en `GRUPO`, sembrar `1O+1F+1O` con dos travesaños `VI` y PSM004 fuera de tabla a 0 € con aviso.

18/11/2026, contraste en Render de los 6 PDF sin precio (presupuestos `260001`–`260007`, «PRUEBA CLAUDE»; entradas del operador de `banco.json` de la copia del 13/11, nunca precios, `VARIOS` ni PVP manual). Los precios son de cálculo: 83.367/83.367 `articulos_pvp` idénticos a `ArticulosPVP.csv`, 0 filas `de_usuario`, 0 líneas previas. De 28 líneas: 14 exactas, 2 a +0,02 (`GM8787M`), 3 con medida impresa distinta de la valorada en Productor (V4, V6 y ENTRADA de `260465`: cuadran con 1250, 1520 y 980 en `260007`), 2 por regla (−73,23 herraje del `2OFI` en `GRUPO`; −5,93 `1O+1F+1O`, que no admite Diseño V3), 5 por entrada manual de Productor (`VARIOS`, PVP manual) y 3 sin precio (`C2FI` por `GM487`/`GM492`, mirador `260289` por `PSESQCOM` sin PVP en `VS`, `PSM004` fuera de tabla). Arreglo publicado el 18/11 (`bbb859e`, `aa9bec4`): la pieza de un artículo de catálogo sin fila de PVP para su acabado vale 0 con aviso, como Productor (48.336 de 48.359 piezas en EMP0016); ambiguo, precio por tabla y artículo ausente siguen bloqueando. Registro `[valoracion]` por línea guardada (alta y edición de cerramiento) y `scripts/diagnostico-valoraciones.mjs` (solo lectura, agrupa por causa y descarta avisos que también salen en líneas completas). Controles negativos: sin el cambio de `despiezar` cae 1 prueba de core; marcando también el ambiguo cae 1 de integración. Cuatro pruebas que exigían bloqueo con un asociado o herraje sin ninguna fila de PVP (`valorar-con-catalogo`, `herrajes-por-defecto`, `precio-manual` ×2) pasan a la regla nueva con el importe exacto; el bloqueo se sigue probando con PVP genérico ambiguo.

16/11/2026, arreglo local de las causas con regla (sin publicar, sin tocar Render): el alta pregunta `Aca. Acc.` y, si se deja vacío, sigue deduciendo; el editor `Diseño específico` conserva la cota variable horizontal (`FI`/`FS`) fuera de `1OFI`; la mosquitera admite un cargo `VARIOS` tecleado (no hay regla que elija `0,85` frente a `50`); `1PCMA` se puede elegir por código aunque no se dibuje; el cerramiento admite PVP manual. Siguen sin regla el herraje del `2OFI` dentro de un `GRUPO` (`−73,23 €`), `GM487`/`GM492`, el `+0,02 €` de `GM8787M` y la línea 2 del `260595`. El contraste previo, sin estos cambios, está en [auditoría, sección 6](AUDITORIA-PRESUPUESTOS-PDF-2026-11-14.md).

16/11/2026, contraste de los 6 PDF generando cada línea desde la web local (sin cambios de código): de 29 líneas, **11 coinciden / 13 difieren / 5 sin valorar o no creables**; solo `260583` cuadra en total (`2.176,09 €`). Causas medidas: acabado de accesorios que la app deduce en vez de preguntar (`±8,96 €` con una hoja, `±14,27 €` con dos), cargo `VARIOS` de las mosquiteras, el editor `Diseño específico` pierde la cota variable fuera de `1OFI` (`2OFI` queda a cota fija 300), herraje del `2OFI` dentro de un `GRUPO` (`−73,23 €`), `1PCMA` fuera del escaparate y falta de PVP manual en cerramiento. El motor con los datos del documento repite la sección 3.8. Con compacto, el alto que se teclea es el total con cajón. Detalle en [auditoría, sección 6](AUDITORIA-PRESUPUESTOS-PDF-2026-11-14.md). Render devuelve error porque su `DATABASE_URL` falla la autenticación (`28P01`); la del `.env` local conecta. No se ha cambiado esa variable.

14/11/2026, contraste de los 5 presupuestos PDF en `aluminior_real_test` (sin publicar): 32 líneas de `nDoc` `1083`, `1267`, `1274`, `1289` y `1391` (`banco.json`, plantilla de documento si `DisEspecificoSN`). **18 coinciden / 3 difieren / 11 sin valorar**. Coinciden al céntimo `caso-03066` (`899,21 €`), `caso-03038` (`2.921,29 €`) y `caso-02644` (`814,50 €`). Difieren `Lin 481932` (precio manual `446,41 €` frente a despiece `438,83 €`), `Lin 482520` y `Lin 482583` (`+0,02 €`, fila `GM8787M`). Sin valorar: `1083` por acabados por elemento, `Lin 492514` por `GM487`/`GM492` (causa cerrada) y las `PSM001`/`PSM004` porque el servicio de estructura no tiene serie. Detalle en [auditoría](AUDITORIA-PRESUPUESTOS-PDF-2026-11-14.md). No repetir.

14/11/2026, herraje de `1PCMA`/`1PMA`, forma de pago y caché de catálogo (sin publicar): si `herraje_conjuntos` no tiene fila, `opcionesHerrajeDe` y `resolverOpcionesHerraje` toman el conjunto del catálogo de despiece. En `aluminior_real_test`, `1PCMA` (tipo de hoja `4`, `t1HPCD`) sale `ELEGANTPVC+HU536`, igual que las 4/4 muestras de `aluminio.mdb`; `1PMA` (tipo `58`, `t1HAPD`) sale `ELEGANTPVC+HU528`. `SelectorFormaPago` ofrece `01-CONTADO` y `02-TRANSFERENCIA` y conserva un valor ya guardado distinto. `valorarCerramiento` reutiliza `leerCatalogoLinea` entre orígenes de la misma llamada y no deja caché fuera. No cambia el precio. Detalle en [auditoría](AUDITORIA-PRESUPUESTOS-PDF-2026-11-14.md). No repetir.

14/11/2026, mosquiteras `M2` de familia `053` y PVP manual en el alta (sin publicar): `valorarArticulo` valora `PSM001`–`PSM003` por `metrajeSuperficie` cuando `precioEnTabla` es falso (`56,76 €/m²`, mínimo `1,25 m²`: `70,95 €`, `96,49 €` y `82,87 €` en las tres medidas leídas). `ML` y el resto de `M2` siguen sin regla. El alta de artículo y de mosquitera admite `precioUnitarioManual` (`pvpManual = true`, valoración completa, sin aviso); la edición de artículo no lo acepta. El cargo `VARIOS` del despiece no entra. Detalle en [auditoría](AUDITORIA-PRESUPUESTOS-PDF-2026-11-14.md).

14/11/2026, cotas de catálogo y `1OFI` estándar (sin publicar): si la línea no trae el símbolo, el motor de catálogo usa `estructura_cotas.valor_por_defecto` cuando cabe en el hueco. La cota escrita gana. Sin fila no se inventa un número. El FI de `1OFI` sigue saliendo solo de `fiMm`. El descuadre de las `1O` en la prueba de los PDFs quedó explicado en `aluminio.mdb` por el vidrio (`V420AGS4` frente a `V420GS4`) y por `HorasColoc` manuales (`4 h`), sin fallo de margen ni de tarifa ([auditoría](AUDITORIA-PRESUPUESTOS-PDF-2026-11-14.md)). `prepararLineaValorada` valora la `1OFI` estándar con `fiMm` cuando `catalogoDespieceCargado` está activo (`FILA_CENTIMOS`), contrastada al céntimo contra `Lin 492419` (`nDoc 1289`, `900 × 1555`, `FI = 300`, `ELEGANTPVC`, `VM420AGS4`: `544,50 €` de materiales + `270,00 €` de `9 h` de colocación = `814,50 €/ud`). `FI_PENDIENTE` se mantiene solo sin catálogo de despiece (`ESTRUCTURA_NUMBER_V1`). No cierra `GM487`/`GM492`.

14/11/2026, DS4, pasos (2) y (3) implementados y verificados en local (sin publicar; corrige el borrador de `010be6b` y retira en local la prueba rota de `2663207`):
- **Persistencia, dibujo unificado y valoración (`packages/core/src/estructuras/diseno-propio/` y `diseno-propio-cerramiento.ts`):** `modulo.disenoPropio` en `ModuloCerramiento` v3 valorado directamente en `valorarCerramiento` sin inyectar `plantillasPropias`; proyección visual desde `resolverRegiones` + `aperturaTipoHoja` (con pareja `TipoHoja` 9 y barrotillos `BI` dibujados en lienzo, escaparate, miniatura y PDF; identidad PDF blindada con `cotas` y `disenoPropio`); la cota variable (`TipoCota = 1`) sale siempre de la línea (`fiMm` en `1OFI`, `cotas` en el resto) y `configuracionTieneFiExplicito` deja de bloquear `1OFI` cuando lleva `disenoPropio` o `FILA_CENTIMOS`.
- **Editor `Diseño V3` en el configurador web (`packages/core/src/estructuras/diseno-propio/{normalizar,sembrar,inspeccionar,operaciones*}.ts` y `packages/web/.../_components/disenador/diseno-propio/`):** botón `Diseño específico` en `Elemento seleccionado` (`PanelElemento`) que abre `DialogoDisenoPropio` con dibujo técnico interactivo, selección por ratón o teclado de huecos y travesaños, división con travesaños (`HA`, `HB`, `VI`, `VD`; equidistante `2..6` o cota fija validada con «Cota para travesaño no válida.»), edición de `Cota por (mm)` en `1OFI`, hojas en hueco (`1 Hoja` 1/2/5/6 con vierteaguas y manilla, pareja `2O` 8/9 o fijo), vidrio propio por hueco (`CampoVidrio`), barrotillo interior `BI` (`Horizontales` × `Verticales`), `Restablecer catálogo` e integración con `Deshacer/Rehacer`.
- **Contraste real del 260508 (`scripts/lib/contraste-presupuestos/diseno-propio-260508.test.ts`, `ALUMINIOR_CONTRASTE_LOCAL=1`):** los árboles grabados y los construidos con las operaciones del editor coinciden al céntimo en los casos 1 a 4 y 6 a 9 (`191,67 €`, `233,54 €`, `192,99 €`, `238,93 €`, `351,45 €`, `394,16 €`, `322,40 €` con `BI` `2H × 1V` y `220,26 €`). **Caso 10 (`497453`):** en Productor, cambiar `Cota por` a 500 dentro de `Diseño V3` no actualizó la variable de la línea (`FIJO INFERIOR: 300,0`, cortes `300`/`1700`, `460,24 €`); Aluminior, al aceptar, escribe `fiMm = 500` y cobra `449,30 €` (fijado en la prueba). Con la línea en `300` clava los `460,24 €`. Un diseño rechazado no se guarda ni cierra el diálogo. Retirado `resumen-trabajo-diseno-propio.md`. **Pendiente:** sanear `origin/main` (sigue en `2663207`), publicar y hacer QA en navegador; en DS4 paso (1) quedan las familias aún fuera de alcance (`PTA`, correderas, tres o más hojas, curva).

13/11/2026, DS4, tercer paso (sobre `7f723b4`, sin publicar): el generador de plantillas admite **varias hojas sueltas** (cada una en su hueco) y la **pareja de dos hojas con una oscilobatiente** (`TipoHoja` 8 y 9, la ventana `2O` y sus variantes con fijos), separadas por el travesaño invisible. Contraste: de 970 pares, **466 en alcance, 461 idénticos** a la plantilla de Productor (45 de catálogo, 274 de presupuestos, 67 de albaranes, 66 de facturas y los 9 casos del 260508). **Ningún documento difiere.** Difieren 5 plantillas de catálogo (`1O+1F+1O`, `1O+2F+1O`, `3O`, `10101`, `2OFLFSFI`): el catálogo junta en una fila las filas idénticas de varias hojas o vidrios y los documentos no; las filas afectadas en las cuatro primeras son informativas, y la quinta agrupa vidrios iguales (misma medida, cantidad 2). El generador sigue a los documentos. Fuera de alcance (504), con motivo: marco de puerta (136), conjuntos de hojas sin regla (64: tres o más hojas, plegables), travesaño que no es de marco de ventana (55), nodo `Tipo 9` (54), marco con cortes distintos (53), curva (38), marco `3C` (19), pareja abatible `7` (13), correderas `10` (12), `VEN` (12) y otros 48. Reglas en el [informe](paridad/CONTRASTE-PRESUPUESTOS-2026-11-02.md#ds4-tercer-paso--varias-hojas-y-pareja-con-oscilobatiente-13112026). Verificación: `core` 1146 (43 del generador), pruebas de scripts 66 (1 omitida sin `ALUMINIOR_CONTRASTE_LOCAL`), `typecheck` y `check:architecture` limpios; `db`, `etl` y `web` sin ejecutar (sin cambios). Controles negativos: tratando la separación invisible como travesaño vecino cae 1 prueba, con la oscilobatiente en el lado contrario 2, con el módulo 37 al ancho de la hoja 1 y sin la mano de obra de pareja 2. Tres commits locales de DS4 (`7afb5c2`, `7f723b4` y este): siguiente, revisar el conjunto antes de seguir. Sigue sin haber editor ni guardado del diseño.

13/11/2026, DS4, segundo paso (sobre `7afb5c2`, sin publicar): el generador de plantillas admite **una hoja de ventana** abatible u oscilobatiente (`TipoHoja` 1, 2, 5 y 6) en el marco o en un hueco, la **cota variable** de catálogo (entra en las fórmulas con su símbolo, `FI`, `L-FI`; el valor lo da la línea) y el barrotillo en el vidrio de una hoja. Contraste: de 970 pares, **289 en alcance y 289 idénticos** a la plantilla de Productor (29 de catálogo, 168 de presupuestos, 42 de albaranes, 41 de facturas y **los 9 casos del 260508**); ninguno difiere. Fuera de alcance, con motivo: varias hojas (318; es lo siguiente), marco de puerta (136), travesaño que no es de marco de ventana (55), nodo `Tipo 9` (54), curva (38), marco `3C` (19), otros tipos de hoja (34), `VEN` (12) y otros 15. Reglas en el [informe](paridad/CONTRASTE-PRESUPUESTOS-2026-11-02.md#ds4-segundo-paso--una-hoja-y-cota-variable-13112026). Verificación: `core` 1138 (35 del generador), pruebas de scripts 66 (1 omitida sin `ALUMINIOR_CONTRASTE_LOCAL`), `typecheck` y `check:architecture` limpios; `db`, `etl` y `web` sin ejecutar (sin cambios). Controles negativos: con la mano del nombre del tipo caen 3 pruebas, con mano de obra de hueco bajo una hoja 6, con la cota variable por su valor 1 y con el artículo de cierre junto a una hoja 2. Sigue sin haber editor ni guardado del diseño: el operador todavía no puede crear estas piezas en la app.

13/11/2026, DS4, primer paso (sin commit, sin publicar; sobre `5f47b83`): generador de la plantilla de despiece a partir del árbol de diseño, para la familia de fijos. `generarPlantillaDisenoPropio` (`packages/core/src/despiece/diseno-propio/`) recibe los nodos de `EstructurasDiseño` (marco, travesaño, hueco, vidrio, barrotillo) y devuelve las filas que el motor ya sabe valorar como `plantillaPropia`, o «no soportado» con su motivo; nunca inventa. Alcance: marco normal a inglete o recto, travesaños de marco equidistantes o a cota fija (`HA`, `HB`, `VI`, `VD`), anidados, vidrio propio por hueco y barrotillo interior. Contraste (`node --import tsx scripts/contraste-diseno-propio.ts --salida export_datos/contraste-2026-11/EMP0016-copia-aluminio-20261113 --casos output/diseno-especifico-20261113/casos-0017`): de 970 pares árbol/plantilla de la copia de la 0016 del 13/11 y del 260508 de la 0017, **77 entran en el alcance y los 77 salen idénticos** campo a campo a la plantilla que guardó Productor (9 de catálogo, 46 de presupuestos, 8 de albaranes, 8 de facturas y los casos 1, 2, 3, 4, 8 y 9 del 260508); ninguno difiere. Fuera de alcance, con motivo: hojas (650), marco de puerta (136), curva o tirada (38), travesaño que no es de marco de ventana (24), marco `3C` (19), `VEN` (12) y otros 14; ahí están los casos 6, 7 y 10. Reglas en el [informe](paridad/CONTRASTE-PRESUPUESTOS-2026-11-02.md#ds4-primer-paso--generador-de-la-plantilla-de-fijos-13112026). Verificación: `core` 1123 (20 nuevas), pruebas de scripts 65 (4 nuevas; 1 omitida sin `ALUMINIOR_CONTRASTE_LOCAL`), `typecheck` y `check:architecture` limpios; `db`, `etl` y `web` no se han ejecutado (sin cambios en ellos). Controles negativos: sin el desplazamiento de la mano de obra caen 2 pruebas, con la cota siempre en el primer hueco 4, con mano de obra en huecos partidos 2 y sin la sustitución por `REF` 8. Falta de DS4: hojas en un hueco y cota variable de catálogo (casos 6, 7 y 10), guardar el diseño en el módulo y el editor. El operador todavía no puede crear estas piezas en la app.

13/11/2026, equipo de Sergio (Ser-Gio), banco montado con las copias del 13/11: `export_datos/herramientas/exportar-csv.mjs` no existía en este equipo y se reconstruyó (privado, ignorado por Git). Reproduce el formato del export original: sobre `export_datos/copia-emp0016.mdb`, las 23 tablas de catálogo salen idénticas celda a celda a los CSV de `export_datos/EMP0016`, salvo 40 filas de `EstructurasDiseño.SeparacionLamas` (`16777220` frente a `1,677722E+07`, valor centinela). Con la copia de la 0016 del 13/11 (613 presupuestos, 231 `GRUPO`, 192 documentos; extracción en `export_datos/contraste-2026-11/EMP0016-copia-aluminio-20261113`, con sus `plantillas-documento.tsv` y `disenos-documento.tsv`) el contraste da **114 coinciden** (`278.182,83 €`) / **61 difieren** (`189.041,60 €`) / **42 sin valorar** (`139.960,98 €`) / **14 no reproducibles** (`41.861,39 €`), receta igual en **149**. Los 225 `GRUPO` hasta octubre repiten exactamente 111 / 60 / 41 / 13 y receta 145, que es el control de que la base reconstruida equivale a la del equipo del titular; los 6 de noviembre dan 3 / 1 / 1 / 1. Regresión local (`ALUMINIOR_CONTRASTE_LOCAL=1`): 25 de 25. Volcados del 260508 de la 0017 regenerados en `output/diseno-especifico-20261113/casos-0017/` (falta `VDatosLinEstr`). Sin cambios de código. No repetir el montaje ni la medición; sigue DS4.

13/11/2026, juego de casos de diseño específico en Productor (0017, presupuesto 260508): 9 casos grabados con precio (travesaños equidistantes y a cota fija, hoja practicable y oscilobatiente en un hueco, barrotillo interior, serie PVC y `1OFI` con la cota del fijo cambiada); tabla en la [guía](paridad/GUIA-DISENADOR-PRODUCTOR.md#juego-de-casos-del-13112026-0017-presupuesto-260508-id-1316). Son el contraste del generador de DS4. Para seguir en otro equipo, qué copiar y por dónde empezar: [relevo del 13/11](CONTINUAR-EN-WINDOWS.md#0-relevo-del-31102026-equipo-del-titular-con-visión).

13/11/2026, diseño específico (sin commit, sin publicar; sobre `3a8d700`): la causa mayor de los `difiere` del banco de `GRUPO` de la 0016 era el diseño específico. En Productor el operador abre `Diseño V3` (cartabón) y cambia la pieza: añade travesaños o les fija la cota, mete una hoja en un hueco, pone otro vidrio en un cristal o barrotillos interiores; la línea queda con `DisEspecificoSN` y Productor guarda con el documento **una plantilla de despiece propia** (`EstructurasArticulos`, `TipoDoc = VPRES`) y el árbol (`EstructurasDiseño`). Aluminior despiezaba esas piezas con la plantilla de catálogo. En la copia del 31/10 hay 170 elementos así en 83 de los 225 `GRUPO`. Incorporado: (1) plantilla propia del módulo (`plantillaPropia` en `valorarEstructura`, `plantillasPropias` por id de módulo en `valorarCerramiento`, aplicada en `leerCatalogoLinea`); (2) vidrio propio del hueco (`vidrioPropio` en la fila de cristal: cambia solo ese cristal, con su junquillo y juntas); (3) barrotillo interior `BI` (`core/despiece/linea-catalogo/barrotillos.ts`: mide el cristal que referencia, sin descuento, por el número de barras); (4) metraje por metro con múltiplo de largo en `importe-fila.ts` (cada pieza sube a su múltiplo; demostrado solo con `BI`, 15 filas de 4 presupuestos; el mínimo por metro sigue bloqueando); (5) el snapshot admite más de cinco cristales por pieza (un fijo real de 9 huecos fallaba). El banco lee las plantillas y diseños del documento de dos volcados de la copia (`scripts/volcar-tabla-mdb.ps1`, solo lectura). Resultado en la 0016: de 83 / 90 / 39 / 13 a **111 coinciden** (90 docs, `273.023,76 €`) / **60 difieren** (55 docs, `186.189,44 €`) / **41 sin valorar** (40 docs, `139.088,35 €`) / **13 no reproducibles**; receta igual en **145** (antes 114). 28 `GRUPO` pasan a coincidir, ninguno deja de hacerlo y 2 (`917`, `939`, diseño con curva y artículo `157`) pasan de un importe equivocado a «sin valorar». Contraste en Productor por visión, empresa de pruebas 0017, presupuesto 260507 (se queda como referencia): fijo 1.200 × 1.200 `GMA350` con travesaño a cota fija 300 y `VCG6` en el hueco inferior, 236,96 € en Productor y 236,96 € en Aluminior con su plantilla (153,31 € con la de catálogo); es el caso `regresion-10`. **Límite que importa:** el motor acierta cuando recibe la plantilla que generó Productor, pero Aluminior no tiene el editor `Diseño V3` ni genera esa plantilla desde el diseño, así que el operador todavía no puede crear estas piezas en la app; es DS4 en el [roadmap](../ROADMAP-PARIDAD-PRODUCTOR.md). Detalle y lo que queda: [informe](paridad/CONTRASTE-PRESUPUESTOS-2026-11-02.md#actualización-del-13112026-diseño-específico--vigente) y [guía, Diseño V3](paridad/GUIA-DISENADOR-PRODUCTOR.md#diseño-v3-observado-el-13112026-empresa-de-pruebas-presupuesto-260507). Verificación: `core` 1103, `db` 56, `etl` 115, `web` 998 (en serie), pruebas del banco y del contraste 61 (la regresión local, con 10 casos, pasa con `ALUMINIOR_CONTRASTE_LOCAL=1`), `typecheck` y `check:architecture` limpios. Controles negativos: sin los arreglos caen 3 pruebas de `core` (vidrio propio, múltiplo por metro, más de cinco cristales), las 2 de integración web de la plantilla propia y la regresión local.

12/11/2026, banco de contraste de `GRUPO` de la 0016 tras `30dbc16` y reglas de compacto en cerramientos: repetido `scripts/contraste-presupuestos.ts` contra `aluminior_real_test` (225 `GRUPO`, 186 documentos). El commit `30dbc16` (junto con E2, GR2, DS3 y CF1 ya integrados desde la última medición registrada de `3504eb4`: 24 coinciden / 91 difieren / 97 sin valorar / 13 no reproducibles) situó la base en **72 coinciden** (`147.343,61 €`, +48) / **101 difieren** (`315.180,99 €`) / **39 sin valorar** (`135.776,95 €`, −58) / **13 no reproducibles** (`40.327,66 €`). Analizadas las diferencias por causa e incorporadas tres reglas demostradas en datos reales: (1) `modulosSuperioresCerramiento` e `indiceModuloCompacto` (`@aluminior/core/estructuras`): en Productor, `VAccesorios.nModulo` (`1..N`, familia 100) indexa siempre las columnas de la fila superior (módulos sin anclaje `'abajo'` en su cadena desde la raíz), demostrado en el 100 % de los más de 50 `GRUPO` multifila con compacto de `EMP0013`–`EMP0016` (`871, 881, 1029, 1124, 1263, 1339, 1368` en la 0016); además, cuando `nLinEstrGrupo` es `0` (`1249`) o procede de un presupuesto copiado (`1124, 1313`), el banco enlaza el elemento `COM*` por su orden de `nModulo` en vez de tomar siempre el primero; (2) `acabadoGuias` / `acabadoGuiasCodigo` (`guias-compacto.ts`, `compacto-cerramiento.ts`): en las 351 filas de plantilla de `COM001`–`COM017`, `COMPVAL` usa siempre `VAccesorios.Acabado` y `CompAccAcaGuias` se aplica al perfil de guía lateral (`GUIAIZ`/`GUIADE`), por lo que sin guía central (`!GuiaCentralSN`) los subacabados `CompAccAca*` se valoran sin apartar el compacto (7 `GRUPO`, `20.883,07 €`, pasan a coincidir al céntimo: `937, 1234, 1239, 1264, 1265, 1274, 1287`); (3) confirmación de `descuento-guias.ts` en toda la exportación (`EMP0013`–`EMP0016`, 25 `GRUPO` en `VPRES` más `VALB 280` y `VFAC 365`; 21 multicolumna con 59 módulos con guías): el primer módulo por la izquierda descuenta ambas guías y todo módulo con otra pieza a su izquierda descuenta solo `guiaDerecha`, incluso si la pieza izquierda es un fijo sin compacto (`0013` `159, 269`; `0014` `1042, 1074`); en los 3 casos con módulo apilado debajo de un compacto con guías (`0013` `269, 596`; `0015` `330`, ninguno en la 0016), las guías estrechan también el módulo inferior. Con ello la 0016 pasa a **83 coinciden** (68 docs, `190.858,31 €`, +11 frente a `30dbc16` y +59 frente a `3504eb4`) / **90 difieren** (80 docs, `271.666,29 €`, −11) / **39 sin valorar** (38 docs, `135.776,95 €`) / **13 no reproducibles** (13 docs, `40.327,66 €`); receta igual en **114** (frente a 76 en `3504eb4` y 109 en `30dbc16`) y reparto de uniones coincidente en **172** (frente a 170). Verificación: `core` 1097, `db` 56, `etl` 115, `web` 996 (en serie), `scripts/lib` 58 (incluido `regresion-local.test.ts`), `typecheck` y `check:architecture` limpios; controles negativos verificados.

12/11/2026, primera sesión con mochila en el equipo del titular (en el commit `30dbc16`, sin publicar): compacto y guías contrastados en Productor, empresa de pruebas 0017, presupuesto 260504 (dos líneas; se queda ahí como referencia). Demostrado: las guías estrechan la ventana por su `DescuentoGuia` (2O de 1.200 con GMG010 a ambos lados → 1.094; con PSG002 a un lado → 1.160) y el compacto conserva el ancho del hueco; largo de guía = alto − cajón y 5 min de `MOCOMP` por guía con otra guía y otra altura; el compacto, sus lamas y sus guías van en el acabado de la ventana, no en el de accesorios; cajón 185 por encima de 1.600. Aplicado en `core/estructuras/descuento-guias.ts`, `compactoEfectivoModulo` y `valorarCerramiento`; se retira el aviso «regla de un solo presupuesto». Mismo caso en la web local con el catálogo real: 630,47 € + IVA 132,40 € = 762,87 €, igual que Productor (antes 636,31 €). Control negativo: con el valorador anterior caen 2 de las 3 pruebas nuevas y el importe vuelve a 638,20 €. En filas de varias piezas la guía izquierda no descuenta si hay otra pieza a su izquierda: observado primero en el presupuesto 970 de EMP0016 y confirmado después en los 21 cerramientos multicolumna con guías de EMP0013–EMP0016. Detalle, tabla y diferencias que quedan en [GUIA-DISENADOR §5](paridad/GUIA-DISENADOR-PRODUCTOR.md#contraste-del-12112026-empresa-de-pruebas-presupuesto-260504). Las líneas ya guardadas con guías conservan su importe hasta reabrirlas y guardarlas. En este equipo `node_modules` tiene Next 15.5.21, no la 15.5.29 de `package.json`: hacer `npm ci` antes de dar por buena una compilación.

09/11/2026, Dashboard: la pestaña Inicio pasa a llamarse Dashboard y deja de mostrar los conteos de tablas. En su lugar hay calendario mensual, semana por franjas (07:00–20:00) y notas con observaciones, urgencia 1–5 y hecho. Migración `0037_agenda` (tablas `agenda_eventos` y `agenda_notas`, con `origen`/`externo_id` reservados para Google Calendar). Aplicada en Supabase el 09/11/2026: 38 migraciones, las dos tablas con RLS. Probada en navegador el 09/11/2026 contra el Postgres local, en escritorio y móvil: corregidos el mes (salía en una sola línea), el formulario de trabajo (se cerraba solo en desarrollo, salía descentrado y perdía lo escrito al fallar la validación) y el contador del día. Después: notas compactas (una línea, se despliegan para editar; las hechas plegadas), día opcional en la nota, marcas en el mes (círculo = trabajo, triángulo = tarea pendiente) y títulos legibles con trabajos solapados. Migración `0038_agenda_notas_dia` (columna `dia` nullable en `agenda_notas`): aplicada en Supabase el 09/11/2026 (39 migraciones). Publicado en producción el 09/11/2026. Presupuesto dictado (09/11/2026, publicado): pantalla `/dashboard/presupuestos/dictado`, con acceso desde Presupuestos («Dictar») y Dashboard. Graba audio o acepta texto; Groq transcribe (`whisper-large-v3-turbo`) y extrae nombre, teléfono, dirección, qué quiere montar y medidas en mm (`openai/gpt-oss-120b`, salida con esquema y saneada en `@aluminior/core/dictado`). Si el teléfono coincide con un cliente activo, se propone enlazarlo. El operador revisa y el presupuesto se crea con el alta normal: datos de contacto, medidas y transcripción en observaciones, sin valorar; la IA no pone precios. Clave: `GROQ_API_KEY` (también en Render). Pendiente: proponer líneas del configurador a partir de lo dictado. Los manuales siguen diciendo Inicio porque describen la app publicada.

Contexto que no cambia (quién prueba, URLs, rutas, accesos): [CONTEXTO-OPERATIVO.md](CONTEXTO-OPERATIVO.md).

10/11/2026, piezas sin precio: cuando una pieza del despiece no tiene PVP en la tarifa, el resultado guardado de la línea la registra (diagnóstico `SIN_PRECIO`, no bloqueante) y la ficha del presupuesto lo avisa por línea y abre una ventana (una vez por sesión) para ponerle precio: por metro, m² o unidad, «Solo en este presupuesto» (`preciosManuales` en la configuración de la línea) o «En la tarifa» (alta en `articulos_pvp` con `de_usuario`, en la unidad del artículo, sin pisar un PVP existente). Después la línea se revalora con sus datos. El precio manual solo rellena huecos y queda a la vista («precio puesto a mano»). Migración `0036_precio_de_usuario` (columna `de_usuario`); el cargador de tarifas no pisa esos precios. Verificación: core 1075, etl 115, web 992 (en serie) más los nuevos de integración; control negativo: sin aplicar el precio manual caen 3 pruebas. Publicado (`f2631dc`, `cd85b10`; 0036 aplicada en Supabase, 37 migraciones, 0 precios `de_usuario`). Probado en producción en el 260022: con PSG002 la ventana se abre sola, «Solo en este presupuesto» a 12,50 €/m da 527,02 € (492,02 + 30 de guías + 5 de mano de obra) y la línea vuelve a 492,02 € al quitar las guías; el precio manual de PSG100 queda en su configuración sin efecto. El pendiente del acabado del compacto y sus guías (tomaban el de accesorios) quedó resuelto el 12/11/2026 con la mochila: van en el de la ventana.

10/11/2026, guías de persiana: el selector ofrece los conjuntos 051 de Productor (GMG001-GMG014, PSG001-PSG011) en vez de artículos sueltos, y cada guía entra en el precio con la regla del único caso de EMP0016 (presupuesto 970): perfil `GP` a metro lineal con largo = alto del compacto − cajón y 5 min de `MOCOMP` por guía. La línea sale con aviso hasta contrastarlo en Productor con la mochila (otra guía, otra altura, `DescuentoGuia`, origen de los 5 min). Guías antiguas guardadas con el código del perfil (`PSG100`) siguen resolviendo. PSG90/100/120/120L no tienen PVP en EMP0016: se marcan «sin precio» y la línea queda sin valorar. Comprobado contra el catálogo de Supabase (solo lectura): 1O ELEGANTPVC 800 × 1.045 con COM001 pasa de 453,77 a 496,21 € con GMG010 a ambos lados. `disenador.css` se partió (`catalogo-codigo.css`) para cumplir el control de modularidad. Verificación: core 1068, web 987 (en serie), typecheck y `check:architecture` limpios; control negativo: desconectar las guías tumba 3 pruebas.

09/11/2026, revisión en producción (Render live `143f4e7`) de las cinco quejas del operador, repetidas como él: buscar cliente por calle («sahara 87» en Presupuestos y en Clientes) y filtrar presupuestos por cliente (`?cliente=00429`) funcionan; escribir `C2` + Enter en el catálogo coloca la corredera de dos hojas; C2, C2FI, C2FS y C2FSFI salen en Ventanas correderas 90º; el compacto se dibuja con cajón, guías laterales y las opciones predeterminadas (Guía central No, Accionamiento Recogedor). El presupuesto 260022 seguía «sin valorar» porque su línea se guardó antes del despliegue; al reabrirla y guardarla sin cambios vale 492,02 € (aviso: vidrio de 28 mm fuera del rango de doble acristalamiento de ELEGANTPVC). Ninguna otra línea de la base conserva el aviso «sin una opción marcada». Pendiente: las guías laterales siguen sin entrar en el precio.

09/11/2026, prueba con el operador: el compacto y las guías no se entendían, y la ventana quedaba sin
valorar. Causa observada: `estructura_opciones_accesorio` tiene 0 filas en la base que usa la web, y el
despiece de `COM001` exige una opción de `Guía Central`; sin ella anula el precio de toda la ventana.
El panel ahora muestra modelo, cajón, guías izquierda/derecha y las opciones con su título, marca las
predeterminadas al elegir y, si la tabla sigue vacía, el motor usa el catálogo exportado de EMP0016.
Las guías laterales se dibujan y se guardan; no entran en el precio (sin regla de metraje contrastada).
Registro y medidas manuales siguen fuera.

09/11/2026, prueba con el operador (publicado en `1e8dd34`): en presupuestos se elige la ventana escribiendo su código en el catálogo inferior y en `Añadir ventana`. Enter o `Elegir` coloca la coincidencia exacta (`2` no es `2O`; `2O+FIJO` equivale a `2O+ FIJO`). Si no hay plantilla dibujable, avisa y no inserta. Guía del diseñador y tutorial (`Manual/TUTORIAL-JAVI.md` y la frase equivalente del HTML) actualizados.

07/11/2026: `main` = `eea1917` (sobre `226f130`, integración de `feat/ds3-hueco-panel`). Lote revisado por el
arquitecto tras el trabajo de Gemini, sin migraciones nuevas. Contenido: alta de línea unificada en
`Cerramiento` y `Artículos` (sin pestaña `Estructuras`), con las pestañas `Catálogo`, `Propiedades`,
`Uniones`, `Opc.Herraje`, `Cargos Adic.` y `Acristalamiento`; botón `Uniones` que recorre las uniones
sin configurar; compacto y tapajuntas por elemento (`TapajuntasModulo`, `descontarHueco`); serie efectiva
de la unión heredada del módulo contiguo (`serieEfectivaUnion`); mano de obra por cantidad
(`totalLineaCerramiento` multiplica materiales y horas por unidad); el hueco (`invisible`) describe como
«FIJO DE 1 HUECO»; etiqueta `h / ud.`; y las acciones de la lista de presupuestos ya no se solapan.
**Mano de obra por cantidad, demostrada en la 0016** (`Anterior.mdb`, copia, solo lectura): `nDoc 1132`
GRUPO `Cdad = 2`, `MOCOL` 840 min en total (420 por unidad), `Precio` 842,52 € y total 1.685,04 €
(coincide al céntimo; el comportamiento anterior daba 1.475,04 €). **Residuo abierto:** `nDoc 887`,
`Precio` 5.233,35 € frente a 5.233,28 € calculados (7 céntimos por unidad, 14 en el total) con 8 filas,
`Cdad = 2` y +15 %; es el residuo de comisión sumada del [banco](paridad/BANCO-CONTRASTE-2026-10-03.md), y el
test lo comprueba con tolerancia explícita (≤ 0,10 €), no como igualdad. No tocar el redondeo de la
comisión sin una regla demostrada. Verificación: core 1054, web 969 (en serie; en paralelo los tests de
integración con Postgres se bloquean entre sí por interbloqueo y fallan al azar también sin estos cambios),
typecheck y `check:architecture` limpios. Los tests de `db` necesitan Postgres en `127.0.0.1:55433`.
El tutorial para Javi (`Manual/TUTORIAL-JAVI.md` y `.html` autocontenido, 29 capturas) se rehízo el
07/11 desde producción con el flujo nuevo; los datos de prueba (presupuesto 260021 «PRUEBA JAVI», cliente
00526) siguen en producción y hay que borrarlos al terminar la prueba. Pendiente: el panel de acciones de
la lista (`nowrap`) no se ha comprobado a 375 px; el descuento de hueco del compacto y el tapajuntas por
elemento no se han contrastado con un documento real de Productor.

06/11/2026: `main` = `ab4c5b9` (suma PDF1 y DS2 sobre `7bd12d3`). Último despliegue comprobado en Render: `7bd12d3` (`dep-dbmcj0ajnfac7399g5l0`, 05/11 18:24 UTC); el de `ab4c5b9` está sin comprobar. Todas las ramas de trabajo están integradas en `main`; ningún worktree tiene commits propios. Incluye M1, E2, GR1 (motor y UI), E5, E5b, E6, DS2, DG1 (`8334f60`), VA1 (`5b709ac`), S2 (`5298a7b`), GR2 (`1040a92`, `a3ffc67`) y el arreglo del banco (`7bd12d3`). Sin migraciones nuevas desde la 0035. Los párrafos siguientes que dicen «rama», «local», «sin commit» o «sin publicar» son antecedentes fechados: su código ya está en `main`.

Producción, 03/11/2026: `main` = `46fd472` (M1 uniones + línea E1 de Windows +
DS2/GR1/E5/E5b), live en Render (`dep-dbl2kdp7lnhs738jfc3g`, 120 s, logs sin
errores; `/login` 200 y el resto redirige al login). Supabase: 36 migraciones
(hasta `0035`) y 52 uniones cargadas. Sin QA funcional con sesión en producción.

03/11/2026, `main` = `0a4958b` (fusión `integracion/codex-e2-20261103`): E2 integrado,
sin medir en la 0016. La medición queda pendiente; desde el 05/11 el banco se
monta en este portátil (ver GR2). No reimplementar la serie propia
de la unión. El único siguiente está en [Siguiente paso](#siguiente-paso).

04/11/2026, rama `fix/s2-next-zod-seguridad` (desde `5b709ac`; publicada después en
`main` como `5298a7b`), tarea S2: `next` 15.5.27→15.5.29 exacto y `zod` ^4.4.3→^4.6.7.
GitHub marca 15.5.28 como primera parcheada de GHSA-2464 y GHSA-p3m5; 15.5.29
es la instalada y queda fuera del rango `<=15.5.28` de GHSA-7qx7 y GHSA-f3mh.
GHSA-mrhx se corrige desde 4.6.6; instalada 4.6.7, última 4.x publicada.
GHSA-pc58-hwjq-p385 sigue sin versión parcheada en el advisory (`<16.0.0` y
`>=16.0.0`, `patched_versions` vacío); el release 15.5.29 lo cita, pero no se
sube a 16. Riesgo residual: en `packages/web` no hay `fetch(`, `return fetch(`,
`return await fetch(`, `new Response(res.body` ni `NextResponse.rewrite`.
`npm audit --omit=dev`: 0. `npm audit`: 3 de desarrollo, vitest/@vitest/mocker
<=4.1.11 y vite <=6.4.3, pendiente aparte; el override no se toca. `test:ci`:
core 1041, db 56, etl 114 y 1 omitida, web 928. E2e 10/10. Build Next 15.5.29.
No se prueba un exploit. Producción pasó a 15.5.29 con `5298a7b` (04/11). El puntero no cambia.
No repetir la revisión del anuncio del 14/10.

04/11/2026, rama `feat/va1-validar-aceptar` (desde `8334f60`; en `main` como `5b709ac`),
tarea VA1: al aceptar un cerramiento, Aluminior rechaza elementos sin serie,
vidrio o acabado efectivos y uniones sin configurar. Nada se escribe. La copia
no se valida. Abrir una línea antigua no la reescribe; guardarla exige completar
los materiales. Hipótesis: identificación `código de ancho x alto`, aviso de
todas las faltas a la vez, y vidrio obligatorio también sin hueco acristalado.
`test:ci` del 04/11 en verde: core 1041, db 56, etl 114 y 1 omitida, web 928.
El control negativo, con la llamada desconectada, hace caer 3 pruebas que
afirman el rechazo; otras 10 de la misma pasada en paralelo fueron bloqueos y
pasan aisladas; el arquitecto lo repitió y caen exactamente 3 de 928. E2e local
10/10. Navegador 04/11 en `aluminior_audit_test`, puerto 3006: aceptar
sin vidrio muestra el aviso y deja el dibujo; con vidrio se guarda. Sin mochila
no hay comparación lateral. No mide el banco. El puntero no cambia.

04/11/2026, rama `feat/d1-descripcion-grupo` (`cd3dba4`; en `main` como `8334f60`), tarea DG1: descripción generada
del GRUPO en alta, edición y copia con regeneración. Un bloque por elemento, en
el orden de `modulos`, con medidas nominales (`1.200,0`), color, código de serie
y vidrio resuelto; la unión no entra; el compacto cierra el bloque de su elemento.
Los documentos ya guardados no se reescriben. La serie sale como código: falta
migrar `conjuntos.descripcion` (DG1b). Hipótesis sin confirmar en Productor: texto
de un elemento sin vidrio, orden de bloques cuando la composición no es una
cadena, y por qué el 260499 mostró solo el primer elemento. Sin mochila no hay
comparación lateral. La edición manual de la descripción no entra. `test:ci`
del 04/11: core 1034, db 56, etl 114 (1 omitida), web 923, todos verdes. Al
volver a `descripcionCerramiento` en el alta, cae 1 de 923 pruebas web: guarda
`CERRAMIENTO SEGÚN DIBUJO · 2O`; el arquitecto repitió el control por separado en
edición (cae 1) y copia (caen 2). En navegador, la columna Descripción se
estrechaba a 134 px a 1024 de ancho; corregida con ancho mínimo. No rehacer la función ni medir el banco desde
este portátil.

Anterior — 19/10, auditoría, no es el puntero: Render entonces en `40cedd1`;
diez recorridos con BD Docker y QA local; Auth real y aceptación Productor
pendientes; E1 comercial y tarifa dinámica sin activar; G6 protegido.
[Auditoría](paridad/AUDITORIA-INTEGRACION-REA-2026-10-19.md) y
[relevo del 18/10](paridad/RELEVO-APLICACION-ALUMINIOR-2026-10-18.md#continuar-en-otra-conversación).

Anterior — revisión documental y producción: 12/10/2026. Código `40cedd1` live en Render,
deploy `dep-db6hi2navr4c739d2e4g`, terminado a las 19:31:21 Europe/Madrid
(17:31:21 UTC). Supabase: 33 migraciones, 0031/0032 y carga dirigida aplicadas;
QA técnico remoto y preservación final correctos en la entrega del 12/10. Ver
[publicación del 12/10](paridad/PUBLICACION-CLONERSOFT-2026-10-12.md).
La revisión funcional del 09/10 en `487feb1` y la consulta Render del 10/10
son antecedentes conservados. La auditoría del 19/10 confirma versión, destino
y 33 migraciones; no repite las escrituras QA de aquella publicación.
Se preservan la cobertura histórica del 03/10 y la investigación E1 del 04/10.
[Auditoría documental](AUDITORIA-DOCUMENTAL-2026-10-10.md) y
[continuación en Windows](CONTINUAR-EN-WINDOWS.md).
Consolidación documental inicial: `ee0dc16`, sobre `9bc879e`.
Este es el único punto de entrada de estado y siguiente trabajo.
El [roadmap operativo](../ROADMAP-PARIDAD-PRODUCTOR.md) conserva el orden y
estado único de las tareas de paridad, con mantenimiento documental obligatorio.

## E1: ensayo autorizado y preparación — 19/10/2026

Sergio autoriza el ensayo aislado de configuración/redondeo y la aplicación
de lo demostrado, manteniendo G6 y producción intactos. Caso sintético R1
preparado: cuatro predicciones distintas, reproducidas por cálculo racional
y Decimal independiente. No es una observación de Productor ni cambia dinero.
Inventario administrativo ejecutado por Sergio y verificado: Hyper-V responde,
cero VMs registradas, Sandbox deshabilitado. La consulta por permisos queda
resuelta; no repetir el comando. Sergio indica aprovechar la instalación
existente: copia preparada de 341 archivos/220.429.241 bytes, sin MDB, empresas,
credenciales o enlaces, con hashes de origen/copia verificados. No exigir una
demo antes de probarla. Sandbox habilitado por el activador revisado:
`Disabled → Enabled`, sin error. Reinicio completado y perfil abierto; recibo
invitado verifica los 341 archivos y cero adaptadores de red activos. Al abrir
«Productor copia E1», el comprobador exige Crystal Reports 13.0.35. Primera
unidad detenida y revisada; no es Productor operativo ni R1. El MSI local
declara 13.0.0.99; el paquete oficial firmado declara 13.0.35.4870, coincidente
con el requisito observado. Instalado sólo en el invitado
`d8248510-bae0-4a2e-a208-93484eee479c` como SYSTEM: msiexec terminó en 0, sin
reinicio, y el registro de 32 bits muestra esa versión y el ProductCode
`{E43D7D73-C531-4EB3-ACC9-0EF11E1A84B0}`. El comprobador de Crystal ya no aparece
al reabrir la copia. El siguiente diálogo, sin pulsar Aceptar, dice que es
necesario actualizar los controles y librerías. No repetir
reinicio/activador/inventario ni instalar componentes en el host.
Referencia 46.30.0006; la caché 42.35 queda fuera. Licencia/configuración todavía
sin observar. No se han cambiado cálculos de Aluminior.
[Procedimiento vigente y límites](paridad/PASO-E1-DESPUNTE.md#ensayo-autorizado-del-1910-configuración-y-redondeo).
RED/locale siguen sin capturar; no se ejecuta el original en el host ni se
activa el cargo. No repetir la auditoría o la investigación interna de Windows.

## Auditoría de integración REA — 19/10/2026

No están completas todas las fases. Se contrastan documentos, consumidores del
código, Render/BD en sólo lectura y recorridos QA existentes. En Docker nuevo:
56 DB, 881 web y diez E2E correctos; 964 core y 68 ETL seleccionados, tipos y
arquitectura correctos. Primera pasada web: cuatro timeouts; se conserva el
fallo y la pasada completa con dos workers efectivos, sin cambiar aserciones
ni tiempos. E2E usa acceso QA local y conserva precio decimal nulo: no acredita
Supabase Auth ni precio comercial aceptado. La hoja QA publicada conserva
incidencias de fabricación y despunte sin cargo.
[Informe, fases abiertas y evidencia](paridad/AUDITORIA-INTEGRACION-REA-2026-10-19.md).
Se retiran punteros que pedían repetir la matriz E1 o limpiar G6. El 19/10 el siguiente de E1 era
empresa sintética nueva y RED/locale/caso discriminante, con autorización del
original. P.6/P.7: Auth real y comparación humana equivalente; guardado aislado
de los diez casos ya probado. Sin cambios de producto, publicación ni cierre global.


## Configurador al 200% nativo — 19/10/2026

La etiqueta Acristalamiento se parte dentro de su campo, sin invadir Acabado.
Control con fuente anterior sólo en memoria: cuatro escenarios fallan; con
la corrección pasan los doce. Chrome visible, tres anchos de ventana,
aceptación/rechazo/reintento, teclado y 58 capturas completas válidas.
35 pruebas puras, tipos de cuatro paquetes y arquitectura correctos.
[Resultado, prueba y límites](paridad/RELEVO-APLICACION-ALUMINIOR-2026-10-18.md#resultado-local-p6p7-de-zoom-nativo--1910).
Sólo entrega local sin BD ni persistencia. El 19/10 el siguiente era comparación humana con
Productor y recorrido autenticado con BD efímera autorizada. P.6/P.7 sigue abierto; no es el puntero.

## Retorno de foco P.6/P.7 local — 18/10/2026

Tras un alta aceptada simulada de cerramiento, el diseñador se reinicia y el
foco llega a «Añadir primera ventana»; Enter permite continuar. Rechazo de
campo, rechazo general y respuesta perdida conservan el borrador y permiten
reintentar. Segunda alta comprobada sin reutilizar la identidad confirmada.
16 escenarios actuales a 1280/768/375/320 y ocho comprobaciones de foco que
fallan con el código anterior; 35 pruebas puras, tipos y arquitectura correctos.
[Resultado, prueba reproducible y límites](paridad/RELEVO-APLICACION-ALUMINIOR-2026-10-18.md#resultado-local-p6p7-de-retorno-tras-alta--1810).
La verificación visual 200% del configurador se completa en la unidad del 19/10 superior.
P.6/P.7 integral continúa en curso. Sin BD, guardado real ni publicación.

## Cabecera y configurador P.6/P.7 local — 18/10/2026

Elegir cliente con Tab/Enter devuelve el foco a Cliente y permite F9 sobre la
cabecera. Al rechazar un alta, el primer campo inválido o la alerta reciben
foco; el borrador se conserva. Seis casos discriminantes fallan con el código
anterior y pasan con el actual. Matriz a 1280/768/375/320, componentes reales,
acciones sintéticas sin persistencia; 35 pruebas puras, tipos y arquitectura.
[Detalle y siguiente unidad](paridad/RELEVO-APLICACION-ALUMINIOR-2026-10-18.md#resultado-local-p6p7-de-cabecera-y-configurador--1810).
El defecto de foco en body observado en esta entrega se corrige en el apartado
superior. No se acredita guardado real ni recorrido autenticado; sin publicación.

## Producción P.6/P.7 local — 18/10/2026

Título de perfil y aviso de coste incompleto conservan referencias largas sin
desbordar la página. Componentes reales con CSS y fixture sintética: diez
combinaciones a 1280/768/375/320/640, teclado, foco, movimiento reducido y zoom
nativo 200% comprobados. 40 pruebas puras, tipos y arquitectura correctos.
[Alcance, evidencia y siguiente unidad](paridad/RELEVO-APLICACION-ALUMINIOR-2026-10-18.md#resultado-local-p6p7-de-producción--1810).
Sin BD ni recorrido autenticado; no publicado ni aceptado en uso real.
P.6/P.7 integral sigue abierto. Los errores de cabecera/configurador se
verifican en la entrega superior; no repetir el tramo de producción.

## Corrección funcional local — 18/10/2026

[Ocho preguntas E1 contrastadas](paridad/IMPLEMENTACION-CLONERSOFT-E1-2026-10-13.md#contraste-de-las-ocho-preguntas).
En Producción → documento → «Coste técnico de despunte», costes iguales con
distinta escala (`4`/`4.0000`) conservan su valoración. Costes distintos o
ausentes siguen sin valorarse. Adaptador puro y vista existente, sin cargo,
SQL ni cambios de presupuesto. Ver [resultado y siguiente entrega](paridad/RELEVO-APLICACION-ALUMINIOR-2026-10-18.md#resultado-local-del-1810-y-siguiente-entrega).
Estado local; no publicado ni aceptado en uso real. E1 económico sigue abierto.

## Investigación REA — 16/10/2026, worktree separado (histórico)

Continuación E1 del **17/10**: [contrato de formato](paridad/IMPLEMENTACION-CLONERSOFT-E1-2026-10-13.md#contrato-de-formato-varformat)
con máscaras/Variant y conversión acreditados estáticamente, referencias oficiales
congeladas y verificación propia. No cierra empates, localización efectiva ni
importe comercial. La [unidad posterior de configuración](paridad/IMPLEMENTACION-CLONERSOFT-E1-2026-10-13.md#proveedor-de-configuración-y-argumento-2)
identifica `gaConfigDAL.Carga` y demuestra el uso condicionado del BSTR `2`
como fallback; no demuestra escalas efectivas iguales a dos. La [unidad de procedencia](paridad/IMPLEMENTACION-CLONERSOFT-E1-2026-10-13.md#procedencia-y-precedencia-del-índice-de-configuración)
sigue AbreRS, la consulta a gaConfig, la recarga y la petición de índice NombreDato.
La [unidad del índice](paridad/IMPLEMENTACION-CLONERSOFT-E1-2026-10-13.md#configuración-construcción-y-selección-del-índice)
sigue configuración, construcción, partición/intercambio y devolución inmediata
de posición ante igualdad. No prueba prioridad primera/última ni equivalencia
de claves. La [continuación de comparación y normalización](paridad/IMPLEMENTACION-CLONERSOFT-E1-2026-10-13.md#comparación-y-normalización-de-claves)
sigue la inicialización del comparador y las dos rutas del normalizador.
No demuestra colación ni normalización efectivas. La [unidad de clave de fila](paridad/IMPLEMENTACION-CLONERSOFT-E1-2026-10-13.md#clave-de-fila-y-transformaciones-del-índice)
atribuye `_gaLstItem.x_Clave +0x38` al cuerpo `0x11074c00` y sigue proveedor,
slots y cuerpo de las transformaciones. La [unidad de predicados internos](paridad/IMPLEMENTACION-CLONERSOFT-E1-2026-10-13.md#predicados-internos-de-rellena)
acredita `+0x48/+0x4c`, intervalos sobre conversión signed16 y efecto en ramas.
La [frontera WCTMB](paridad/IMPLEMENTACION-CLONERSOFT-E1-2026-10-13.md#frontera-widechartomultibyte)
acredita contrato público y enlace candidato ApiSet. La [procedencia del estado](paridad/IMPLEMENTACION-CLONERSOFT-E1-2026-10-13.md#procedencia-del-estado-de-kernelbase)
acredita escrituras y fallback condicionados de las dos celdas. La
[procedencia del selector](paridad/IMPLEMENTACION-CLONERSOFT-E1-2026-10-13.md#procedencia-del-byte-selector-de-kernelbase)
acredita una escritura literal condicionada a `1`. La [identidad del DWORD, 18/10](paridad/IMPLEMENTACION-CLONERSOFT-E1-2026-10-13.md#procedencia-inmediata-del-dword-de-kernelbase)
queda atribuida por bytes y tipos x86 a `_RTL_USER_PROCESS_PARAMETERS.Flags`
en `+0x8`, mediante `TEB → PEB → ProcessParameters`. La [inicialización local de Flags, 18/10](paridad/IMPLEMENTACION-CLONERSOFT-E1-2026-10-13.md#inicialización-local-de-flags)
acredita en ntdll `_RtlCreateProcessParametersInternal@48` la escritura de `1`
en `0x4b2aa8f8`: bit 31 a cero en ese instante del bloque construido.
No demuestra que sea el bloque del PEB leído ni que se ejecute antes del consumidor.
La entrega interna `0x4b2aa9df` y los wrappers Ex/WithTemplate están seguidos.
La [unidad del llamador Ex](paridad/IMPLEMENTACION-CLONERSOFT-E1-2026-10-13.md#llamador-externo-y-destinatario-de-ex)
acredita una llamada en `ncryptprov.dll`, `0x1003da6a`, desde el símbolo
`_CreateSecureProcessEx@28`: el primer argumento es la dirección del slot local
`[EBP-0x64]`. Su lectura posterior y escritura en `+0x29c` están capturadas;
no se atribuye nombre ni valor efectivo a ese offset. El mismo slot vuelve
a leerse para el noveno argumento de una llamada importada a `NtCreateUserProcess`.
**Frontera técnica archivada (no continuar):** esa llamada en `0x1003db34`
(IAT `0x10068438`, lectura del slot en `0x1003dadf`), sin seguir su cuerpo.
El helper intermedio `0x1003da93` no está seguido: no se demuestra conservación
del contenido del slot a través de sus posibles efectos o alias.
No se acredita que este llamador participe en Productor, que el bloque sea el
del PEB leído por KernelBase ni orden previo a su lectura. No repetir la
localización del llamador Ex ni sustituirla por la variante WithTemplate.
No se acredita
escritura del bit 31 a uno, significado del bit, valor efectivo ni ejecución. Campo
`FS:[0x30]+0x228` y resultados del helper siguen abiertos por separado.
Equivalencia y valores efectivos siguen abiertos, después agregados y persistencia.
Cargo desactivado, G6 protegido.
Evidencia privada: `output/e1-varformat-20261017/`, `output/e1-config-20261017/`
y `output/e1-config-origin-20261017/`; índice en `output/e1-index-20261017/`
y continuación en `output/e1-keys-20261017/`; unidad nueva de fila/delegados
en `output/e1-rowkeys-20261017/`; predicados en
`output/e1-rellena-predicates-20261017/`; frontera WCTMB en
`output/e1-widechar-frontier-20261017/`; procedencia de estado en
`output/e1-kernelbase-state-20261017/`; procedencia del selector en
`output/e1-kernelbase-selector-20261017/`; identidad del DWORD en
`output/e1-kernelbase-field-20261018/`; inicialización local de Flags en
`output/e1-flags-writer-20261018/`; llamador Ex y destinatario local en
`output/e1-processparameters-caller-20261018/`. Los trece árboles anteriores completos
429/59/92/146/140/77/127/374/189/198/151/223/269 (2.474 archivos) se preservan por tamaño y SHA-256.

[Relevo completo del 17/10 para otra conversación](paridad/RELEVO-REA-PRODUCTOR-2026-10-17.md):
428, 56, 91 y 145 artefactos privados de los cuatro índices anteriores comprobados por tamaño y SHA-256; resultados de producto
del 16/10 conservados con su fecha, sin nueva ejecución de suites.

[Informe REA](paridad/INVESTIGACION-REA-PRODUCTOR-2026-10-16.md) y
[comparación por capacidades](paridad/COMPARACION-REA-PRODUCTOR-2026-10-16.md),
en `codex/rea-productor-20261016`, desde `307bf54`. Inventario ampliado,
123 identidades managed y contratos seleccionados; pseudocódigo nativo
dirigido obtenido con advertencias, sin repetir análisis global. No cambia
paquetes, datos, producción ni aceptación económica. Fuentes/IL privados en
el output ignorado del worktree; no viajan por Git. Reutilizar antes de extraer.
E1 sigue por configuración, aceptación matemática, agregados y persistencia;
el desglose de formato actualizado es el del 17/10 anterior. G6 protegido.
Las brechas de corte, stock, compras, cobros e informes no son tareas ya
implementadas por haberlas documentado. El roadmap conserva su orden.

## Contraste masivo de GRUPO reales — 02/11/2026

Todos los GRUPO de la 0016 (225, copia del 31/10) y de la 0015 (230),
valorados con el motor sobre el catálogo real local; ver
[contraste](paridad/CONTRASTE-PRESUPUESTOS-2026-11-02.md). Desde julio hay
188 documentos y 59 GRUPO nuevos en la 0016; los PVP no han cambiado. 0016:
23 coinciden al céntimo, 66 difieren con causa identificada, 123 sin valorar
y 13 no se dibujan. Por importe pesan la cota `FI`/`FS` de los fijos sin
transmitir (31 GRUPO), los conjuntos de varias series (E2, 40), el compacto
(E5, 43; en 24 el resto coincide al céntimo) y el vidrio por elemento (E6,
24). El reparto de uniones cambia 44 GRUPO por solo 749 € en total; su
patrón principal es la unión que recorre varias piezas. Las alturas
distintas no explican la asimetría: el 89 % reparte mitad y mitad; el caso
3 sigue siendo una sola observación, ligada al invisible (hipótesis). Campo
del invisible identificado: diseño de un nodo `Tipo = 19` (DS3). La 0015 no
es comparable en precio (tarifa de 2023). Nueve GRUPO reales anonimizados
quedan como regresión local. Ampliado el mismo día a los 17 ejercicios
(2010–2026, 4.107 GRUPO): hasta 2022 no son reproducibles con el catálogo
actual (uniones `CMU…` y series retiradas); en 2023–2026 el 70 % de los
valorados tiene la misma receta que Productor y el compacto es la causa más
frecuente (235). La asimetría del reparto se concentra en las uniones de
guías de compacto. Orden entonces: GR1, E5, E2, E6, GR2. GR1 y E5 quedaron
medidos el 02/11; E2 está en `main` (`0a4958b`) y se midió en la 0016 el 06/11.

GR1 implementado y verificado en local el mismo 02/11/2026 ([contraste §GR1](paridad/CONTRASTE-PRESUPUESTOS-2026-11-02.md#gr1--02112026)): `ModuloCerramiento` v3 admite `cotas?: CotasModulo` (`FI`, `FS`, `VS`, `TD`, `F`, `FD`, `FZ`), `valorarCerramiento` las pasa a `valorarEstructura` y `configuracionGrupo` las lee de `VEstructurasVariables`. En la 0016 los 23 GRUPO que coincidían al céntimo siguen coincidiendo, `cota-fi-fs` baja de 31 (140.530,91 €) a 0 y 26 de los 31 pasan a valorarse (`difiere` sube de 66 a 92 y `sin-valorar` baja de 123 a 97; 10 de los 26 nuevos valorados tienen `receta: igual` y en 5 el resto coincide al céntimo salvo el compacto). Los 5 restantes usan `PSU006` y quedan sin valorar únicamente por `PSESQCOM: sin PVP en la tarifa`. En la 0015 `difiere` sube de 119 a 138 (+19) y `cota-fi-fs` baja de 21 a 3; en 2023–2026 los valorados suben de 482 a 527 (350 con receta igual). El 03/11/2026 la UI del configurador, en `feat/gr1-cotas-ui` (en `main` como `cd3dba4`), muestra junto a Ancho y Alto las cotas de catálogo (`FI`, `FS`, `VS`, `TD`, `F`, `FD`, `FZ`) de las estructuras dibujables; `1OFI` sigue con `fiMm` y no duplica FI. Si el operador no toca el campo, no se escribe `modulo.cotas`. La ubicación es hipótesis y debe confirmarse en Productor. La UI no se ha medido con el banco: no rehacer la UI ni repetir la medición del motor de la 0016. Sin cambios en el motor.

E5 parcial el 02/11/2026 ([contraste §E5, corrección vigente](paridad/CONTRASTE-PRESUPUESTOS-2026-11-02.md#corrección-del-mismo-02112026-vigente)): `ModuloCerramiento` v3 admite `compacto?: CompactoModulo` y `valorarCerramiento` lo propaga sin suponer opciones. El banco (`scripts/lib/banco-contraste/compacto-grupo.ts`) solo transmite el compacto al módulo con opciones guardadas y evidencia completa; si no, lo aparta con su importe. La primera entrega dejaba 53 GRUPO de la 0016 sin valorar por suponer `G1O0`, y su `regresion-06` usaba opciones de otra línea. Corregido: la 0016 vuelve a 23 / 92 / 97 / 13 y la 0015 a 0 / 137 / 72 / 19; `compacto` queda en 53 GRUPO de la 0016 y los tubos o accesorios repetidos pasan a la causa `otro-accesorio` (11). En la 0016, 272 de 276 compactos de GRUPO no guardan `VOpciones`.

M1, 03/11/2026, implementado en `feat/m1-mantenimiento-uniones` (en `main` y producción desde `46fd472`) y no cerrado: alta y edición de uniones, catálogo inyectado en el configurador y recarga que conserva `de_usuario`. Las imágenes de `ESTRUCTURAS` están en `dibujo_catalogo` de Supabase (494 BMP, 03/11/2026), sin copiarlas al repositorio. No se subieron documentos de presupuesto. No se ha repetido el contraste de la 0016 (la 0034 se aplicó en Supabase el mismo 03/11; ver abajo). El precio no es un campo libre: sale de la receta del perfil. El mismo día se corrigieron los seis defectos de la revisión ([corrección](paridad/PLAN-M1-MANTENIMIENTO-UNIONES-2026-11-02.md#corrección-tras-la-revisión--03112026)): validación de escritura con el catálogo de la base, grosor de la base, receta de Productor protegida e imagen subida a `dibujo_catalogo`. En Supabase quedan aplicadas 0033–0035 (36 migraciones) y cargadas las 52 uniones. El 03/11 el siguiente de paridad era E2; está en `main` y se midió en la 0016 el 06/11.

E5b verificado en local el mismo día ([contraste §E5b](paridad/CONTRASTE-PRESUPUESTOS-2026-11-02.md#e5b--opciones-predeterminadas-del-catálogo-02112026-vigente)): la migración `0033_estructura_opciones_accesorio` carga `EstructurasOpcOpciones` (430 filas) y el despiece de accesorios aplica la predeterminada al grupo sin opción guardada. En la 0016 quedan 24 / 91 / 97 / 13; `compacto` baja de 53 a 8, el reparto desde el hueco pasa a ser la causa principal de 31 GRUPO (antes 10) y `regresion-06` coincide al céntimo con datos reales (1.410,08 €). La 0015 queda en 0 / 137 / 72 / 19. El 02/11 **0033 no estaba aplicada en Supabase**: la web funciona sin ella, pero la carga dirigida del motor la exige. El 03/11 producción declara 0033–0035 aplicadas. El 02/11 el siguiente era E2 (varias series en GRUPO); el puntero vigente es medirlo en la 0016, no reimplementarlo.

## Guía del diseñador de Productor — 01/11/2026

Sergio empieza a explicar botón a botón el diseñador de cerramientos.
[GUIA-DISENADOR-PRODUCTOR](paridad/GUIA-DISENADOR-PRODUCTOR.md) recoge escaparate,
`Elemento seleccionado` (perfiles, vidrio, acabado), `Unión` e insertar compacto,
con su catálogo y su cobertura en Aluminior. Comprobado contra la exportación local:
series, vidrios (familia 050), 18 acabados y los 17 compactos `COM…` ya están
importados; el compacto sigue sin modelar (E5). Segunda entrega del mismo día:
botón 4 (`Insertar tapajuntas cerramientos`), recorrido de composición en el lienzo,
cartabón/`Diseño V3` y elemento invisible (viga o pared). Abiertas en el roadmap
DS1 (guía, en curso), DS2 (inserción debajo visible y mover piezas libremente,
requisito de Sergio) y DS3 (elemento invisible). Solo documentación: sin cambios de
código. Las preguntas para el operador están en la guía. July no conectó en este
equipo, así que hay que pasarlas a July desde el otro.

DS2, primer paso, mismo día: en la web local con el catálogo real la inserción
debajo funcionaba, pero solo se llegaba con dos puntos verdes diminutos al
preparar una pieza. Ahora el lienzo tiene un `+` inferior y la barra
«Colocar X debajo»: debajo del elemento seleccionado o, si está ocupado, del
inferior libre más bajo. Verificado con el recorrido de las capturas de Sergio
(2420 × 2420), en escritorio y a 375 px. Tests core 664 correctos, test del
diseñador correcto, tipos y arquitectura limpios. La batería web completa dio
17 timeouts de integración PostgreSQL con el servidor de desarrollo abierto;
esos cuatro ficheros pasan al ejecutarlos en serie. Publicado después en `main` (`ba9a5a5`).

DS2, segundo paso, mismo día: Sergio elige recolocar en anclajes y que las piezas
colgadas de la movida se queden fijas. Implementado en core (`mover-modulo.ts`, 6
tests) y en la web (arrastre con ajuste magnético y botón «Mover elemento» con
destinos enfocables). Verificado en local sobre el 2 × 2 de las capturas
(2420 × 3640 y vuelta a 2420 × 2420), con guardado y recarga. Las uniones afectadas
nacen sin configurar. La observación de Productor no se hizo: el acceso al
escritorio no se concedió. Publicado después en `main` (`ba9a5a5`). Falta prueba de Sergio y
deshacer. El orden económico E1–E11 no cambia; E2 se midió el 06/11.


## Comparativa de presupuestos Productor / Aluminior — 01–02/11/2026

Cinco cerramientos presupuestados en Productor (0017, presupuesto 260503) y en
Aluminior local (260002); ver
[comparativa](paridad/COMPARATIVA-PRESUPUESTOS-2026-11-01.md). Coinciden al
céntimo el 2O de 1200 (514,31), el 2 × 2 con uniones `U` (1.391,88) y la C2
de E7 (267,77), con totales e IVA iguales. Diferencias principales: la
descripción generada, el artículo `GRUPO` en conjuntos de una pieza, la
medida guardada (Productor 2400 con `U`, Aluminior 2401), el formato decimal
del PDF y la validación obligatoria de materiales y uniones. El elemento
invisible quedó observado (precio 0, sin despiece, cuenta en el ancho), y
Corregido el mismo día en código: las uniones configuradas restan la mitad de
su grosor a cada pieza y miden el lado común, regla contrastada con 26
conjuntos reales de la 0016. El 2 × 2 con `U` da 2400 × 2400 y 1.391,88 €, y
el caso 3 da 2800 con uniones de 4,12 € (1.117,76 €; queda la diferencia del
fijo invisible, DS3). Solo para configuraciones nuevas: las líneas guardadas
conservan su geometría. Tests core 677, web 812 en serie; publicado después en `main` (`bc0f227`).
Cobertura: 541 estructuras importadas, 160 dibujables. El compacto sigue
siendo E5.

## Portátil con mochila y relevo al equipo del titular — 31/10/2026

Con la mochila Sentinel conectada (licencia válida, `CLU Validado`) se preparó
la observación E1 y se decidió continuarla en el equipo del tío de Sergio, que
tiene Productor original sin fallos de componentes. En el portátil de Sergio,
Configuración del Programa no abre: falta `TODGUB8.DLL` y el aviso de True DBGrid 8
se repite sin fin. Se instaló solo esa DLL (build 2002 del paquete oficial de
ComponentOne), sin probar todavía su efecto. **No hay valores RED/locale
observados, ni R1 ejecutado, ni regla monetaria nueva.** El cargo sigue
desactivado y E1 `in_progress`.

La guía operativa, los pasos y los límites están en
[CONTINUAR-EN-WINDOWS §0](CONTINUAR-EN-WINDOWS.md#0-relevo-del-31102026-equipo-del-titular-con-visión)
y en el [plan R1 de PASO-E1](paridad/PASO-E1-DESPUNTE.md#plan-r1-con-mochila-31102026).
Claude debe operar Productor con visión (Computer Use), no esperar que lo haga
Sergio. Evidencia privada del portátil en `output/` (ignorada por Git): no viaja
con el repositorio.

## ClonerSoft — continuación local, 14/10/2026

[Selector de registros de tarifa dinámica](paridad/IMPLEMENTACION-CLONERSOFT-TARIFA-DINAMICA-2026-10-14.md)
implementado en `core/precios/tarifa-dinamica/`: cuatro búsquedas ordenadas,
intervalos decimales inclusivos y estados de ausencia, ambigüedad o bloqueo.
Selecciona criterios e identidad; no calcula precio ni activa tarifa.
47 pruebas nuevas; gate ejecutado: 2.004 correctas y la omisión previa por CSV
privado (964 core, 56 DB, 112 ETL, 872 web), tipos y arquitectura correctos;
revisión independiente sin hallazgos reproducibles en el contrato puro.
La aceptación integral Productor y la publicación siguen separadas.

E1, segunda unidad del 14/10: layout del despacho `+0x7ac` validado
estáticamente bajo el constructor VB6 inspeccionado; destino `cargaDetalle`.
Consumidor localizado: `alVDocumentoDespunte.DEScalcula`, con receptor del
formulario demostrado, lectura de `pbAceptar/pDespunte` y transferencia a
`DespuntePorc`/`Despunte`. No prueba reparto ni redondeo comercial.
Las TypeLib de `alBLLvdoc.dll` y `gaBBDD.dll` acreditan las declaraciones
COM del consumidor. La siguiente unidad acredita la creación estática de los
receptores de `alBDADO` como `alRecordset`, WORD `+0x56` de tabla auxiliar,
selector `rsTabla` y cuerpos delegados `rsEdit/rsCampo/rsUpdate`.
Control, reparto y totales también seguidos: selección comercial, sustitución,
descuentos y escrituras estáticas con límites explícitos. La frontera de formato
pasa a `VarFormat` de Automation; configuración efectiva, entrada de agregados
y persistencia durable siguen sin aceptación monetaria. No repetir receptores, selector,
wrappers/getters, declaraciones ya verificadas o inventarios.
[Evidencia y condiciones](paridad/IMPLEMENTACION-CLONERSOFT-E1-2026-10-13.md#control-reparto-y-totales).
Fuentes conservadas, verificadores reproducidos y revisión independiente.
Este lote es documental/estático; el gate de paquetes anterior corresponde a
`2a2dc57`, sin cambio nuevo del motor ni aceptación económica.
El timeout Ghidra anterior permanece como antecedente; no se reabrió la sesión.
Sin ejecución Productor, modificación de G6, datos reales, migraciones nuevas,
operación remota de negocio o despliegue. El navegador publicado no se usa
como evidencia de estos cambios locales.

## ClonerSoft E1 — implementación local parcial, 13/10/2026

[Contrato y entrega](paridad/IMPLEMENTACION-CLONERSOFT-E1-2026-10-13.md):
`core/produccion/despunte-catalogo/` prepara grupos artículo/acabado/tonalidad,
metraje decimal exacto, cantidades de cortes y largo de barra explícito.
La selección condicional respeta filtros conjuntivos y prioridad; los empates
y los datos insuficientes bloquean. Son funciones independientes, sin conectar
presupuestos o producción ni escribir cargos. 67 pruebas nuevas y 1.957
pruebas de paquetes correctas, una omisión previa por CSV privado; tipos y
arquitectura correctos, revisión independiente y aserción de origen reforzada.
La aceptación monetaria E1 permanece abierta.
La investigación del 13/10 localizó nombres candidatos; su continuación
estática del 14/10 figura arriba. Siguen sin demostrar base, cantidades
económicas ni redondeo.
Los detalles, fuentes, contenciones y continuidad están en el contrato y
la [reconciliación del roadmap](../ROADMAP-PARIDAD-PRODUCTOR.md).

## Reconciliación Windows — 13/10/2026 (cerrada localmente)

Integración autorizada de `origin/main` `913dd43` con los siete commits
locales de septiembre, hasta `97099bc`. El main posterior del Mac conserva
el estado operativo vigente; las ampliaciones compatibles de catálogo,
cotas, TMP, dibujo y PDF se recuperan sin convertir los ensayos de septiembre
en aceptación económica o fabricación.
Commit `fa32fba`, con ambos padres y cero conflictos; publicado después (está en `main`).

Se preservan los informes [fase 7/07–13](paridad/fase-7/13-cierre-cotas-c2.md)
y [fase 8/00–13](paridad/fase-8/13-cotas-economicas-y-relevo.md) como evidencia
fechada. Los recuentos 25 plantillas/14 uniones y los contrastes de 03V/C2FI
pertenecen a aquella copia y fecha; no sustituyen el catálogo posterior de
160 estructuras, el banco 400/523 ni las verificaciones de producción.
EMP0015 (2025), EMP0016 (2026), tarifas y originales se mantienen separados;
las copias `Anterior` no aportan muestras independientes.

**Verificación local de la integración, 13/10:** `npm run test:ci`: 1.890
pruebas correctas y una condicionada al CSV privado (850 core, 56 DB, 112 ETL,
872 web). Scripts: 123 Vitest y 119 node:test correctos; tipos de paquetes,
E2E y scripts correctos; arquitectura: 851 archivos, cero infracciones.
Diez recorridos E2E en escritorio/móvil correctos con PostgreSQL sintético:
alta, copia, decimales, PDF y teclado. Se corrigieron la fixture incompleta
de acristalamiento, el TipoPerf omitido por el adaptador CSV, la validación
visual de cotas explícitas y el campo del error de cota vertical. Antes del
arreglo se midieron dos fallos de fixture, quince de CSV con la fixture
completa y dos de cotas. Aserciones originales preservadas.
Revisión independiente: dos hallazgos de cotas, una corrección y gate ejecutado.
`packages/db` y sus migraciones coinciden con HEAD: sin SQL nuevo ni operación
remota. El cierre Git se registra en el historial local; publicación, recepción
y aceptación Productor siguen separadas. La verificación remota de 33/33 de
la sesión anterior es un antecedente, no una reconsulta en esta sesión.
La continuidad funcional sigue en el [roadmap](../ROADMAP-PARIDAD-PRODUCTOR.md)
y [guía Windows](CONTINUAR-EN-WINDOWS.md): P.2, E1/E7 y matriz restante P.6/P.7;
no repetir A3/A4 ni las cargas y migraciones ya documentadas.

## Reconciliación del main Mac — 13/10/2026

Por petición de Sergio, se revisan todos los cambios pendientes y se integra
el main local `6a29bc4` con `origin/main` `4fb54b3`. De 98 archivos pendientes,
77 ya coincidían con el remoto. Se conservan las versiones publicadas de A3/A4,
miniaturas, teclado, precios dimensionales, migraciones y CI. El único código
nuevo frente al remoto es la herramienta de propuesta de doble acristalamiento,
sus pruebas y la corrección del import de `OpcionCatalogo` para scripts.
La herramienta bloquea propuestas cuyo modelo no reproduce el catálogo.
Verificación local: 1.651 pruebas de paquetes correctas y una omitida por CSV
privado, seis pruebas de propuesta y diez recorridos E2E correctos; build,
tipos de paquetes/E2E/scripts y arquitectura (cero infracciones) correctos.
No se incluyen fuentes privadas ni secretos. Las demás ramas locales ya están
contenidas en `origin/main`; los cambios documentales de la copia de auditoría
son antecedentes ya integrados y actualizados, conservados en esa copia.
[TARIFA-DOBLE-ACRISTALAMIENTO](TARIFA-DOBLE-ACRISTALAMIENTO.md) conserva las
hipótesis y decisiones pendientes; publicar el código no aplica la tarifa.
Esta entrega verifica código local y publicación Git; no reconsulta producción,
no aplica migraciones ni certifica aceptación Productor. El siguiente trabajo
sigue siendo la matriz restante de P.6/P.7 y E1 en Windows.

Comprobación directa de Supabase el 13/10/2026 tras petición de aplicar cualquier
migración pendiente: journal remoto con las 33 entradas locales hasta `0032`,
fechas concordantes y cero pendientes. Los hashes coinciden salvo `0020`, cuyo
hash remoto coincide exactamente con el SQL local convertido a CRLF; es una
diferencia de saltos de línea, no de contenido. Verificadas las dimensiones
`double precision` de `lineas`, `acabado_articulo_codigo` y la tabla dimensional
con RLS. Consulta de solo lectura; no se aplicaron migraciones ni se modificaron
datos o journal remoto.

## ClonerSoft publicado técnicamente — 12/10/2026

[Investigación y cambios](paridad/INVESTIGACION-CLONERSOFT-2026-10-12.md) desde
`origin/main` `9ae7a6e`; [publicación y recibos](paridad/PUBLICACION-CLONERSOFT-2026-10-12.md)
en `40cedd1`. EMP0016=2026 y EMP0015=2025 confirmados; copia del banco
identificada por huella. C1: precio por medidas, acabado de artículo y
contención de tarifa plana publicados y verificados en su alcance acotado.
0031/0032 aplicadas; 17.547 metadatos y dos PVP cargados desde la misma
proyección. Respaldo completo y restauración local comprobados; proyección
original de 59 tablas/462.617 filas y 31 migraciones previas intacta.

Gate remoto final correcto: tres documentos QA nuevos sin clientes previos,
siete líneas, guardado/recarga, edición de cantidad con misma identidad,
copia/revisión y cinco PDF, incluido el posterior a F9. Acabado/medidas/PVP
conservados; falta de medidas produce nulos y «Sin valorar» en web/PDF. Tras QA hay 17 presupuestos/12 líneas;
los 14 presupuestos/cinco líneas anteriores conservan sus firmas. El contenido
de las 60 tablas postcarga permanece intacto salvo los documentos, líneas y
tres recibos QA autorizados.

P.6/P.7 está parcialmente publicado: búsqueda/teclado/foco verificados con diez
recorridos escritorio/móvil. 1.644 pruebas correctas, una condicionada a CSV
privado; tipos, arquitectura y build correctos. Ambos workflows de `40cedd1`
finalizaron con `success`. Banco nuevo conserva 400/523 y sus exclusiones.
La MO del vidrio no se activa con coeficientes cero. E1/E2/E6, coste dimensional,
fabricación y aceptación comercial siguen abiertos. La restricción sobre el main antiguo quedó superada por la reconciliación
del 13/10 descrita arriba; las tarifas propuestas siguen sin aplicar.

## Entrega funcional de presupuestos verificada

[A1: auditoría del 09/10](paridad/AUDITORIA-FUNCIONAL-2026-10-09.md) publicada y
verificada sobre 260009: editar/guardar, recargar y PDF descargado válido;
base 665,83 €, IVA 139,82 €, total 805,65 €, con avisos técnicos conservados.
El visor PDF interno quedó gris; archivo analizado y renderizado correctamente.
No certifica paridad económica ni fabricación. Correcciones publicadas: herraje por defecto, errores recuperables, estados de
documento, diagnósticos visibles y cargas de opciones seguras. Acristalamiento
alternativo sin receta verificada queda incompleto. El rechazo de exteriores
fraccionarios de A1 quedó superado por A4/0030: alta, edición, copia y PDF
conservan decimales en producción. Ver informes para pruebas y límites.

## Continuación S1/A2 publicada

[Informe de mantenimiento y miniaturas](paridad/MANTENIMIENTO-Y-MINIATURAS-2026-10-09.md):
audit npm 11→0 y producción 4→0, 1.431 pruebas, tipos/arquitectura/build correctos.
La miniatura representa todo el GRUPO con posiciones/proporciones guardadas.
QA local de tres módulos, dos uniones, guardado/recarga, teclado, escritorio/móvil
y PDF correcto; 260009 repetido en producción mantiene 805,65 € y sus avisos.
No hay cambios de tarifas, valoración ni migraciones. El anuncio posterior de
Next para el 14/10 quedó revisado el 04/11/2026 en `fix/s2-next-zod-seguridad`;
el audit 0 de S1 no lo cubría. No repetir esa revisión.

## A3 publicado

[Informe A3](paridad/IDEMPOTENCIA-PRESUPUESTOS-2026-10-09.md): alta/copia/revisión
idempotentes con recibo transaccional. 0029 aplicada; prueba sintética remota
260010/0, 260011/0 y 260010/1, tres recibos y mismos IDs al reintentar en READ ONLY.
Los nueve documentos anteriores y tres líneas conservan sus huellas.

## Qué funciona

- Producción: catálogo visual de **160 estructuras**, incluida la entrada
  directa al configurador. Migración `0022_catalogo_diseno` y relleno aplicados
  en Supabase según el cierre autorizado del 02/10 y el contexto del usuario.
  **Verificado por Sergio en la web publicada el 02/10/2026:** 160 modelos
  y composición C2 + C3. Esta observación acredita el catálogo y la composición;
  no certifica la valoración del motor.
- Código: composición bidimensional, configuración por elemento, búsqueda de
  vidrio, uniones, guardado de una línea GRUPO, reapertura, copia y PDF.
  La existencia del código no acredita paridad integral con Productor.
- Motor de catálogo integrado en main: tablas de `0023_motor_catalogo`,
  protección `0024_motor_catalogo_rls`, cargador dirigido y lector compatible.
- Producción, **verificada por Claude y recibida en el relevo del Mac del 03/10**:
  Render live en `08310cb4ad0af26e332c26941dbc56228d27d834`, que incluye `e2b0232`.
  Consulta Supabase READ ONLY: 29 migraciones hasta `0028_medidas_nuevas_ventanas`,
  261.301 filas en doce tablas del motor; 15.263 filas de plantilla, 15.063
  parámetros de conjunto/serie y 541 parámetros de estructura. Los conteos
  protegidos coinciden con el relevo. Codex leyó el [documento de coordinación](https://docs.google.com/document/d/1rgwt5oFt1beE7sePN8dINo1cicgjqkl1lTH9VCue4-U/edit)
  y el pendiente July 212; no repitió consultas remotas ni verificó el respaldo.
  Esto acredita el estado informado de carga/despliegue, no aceptación funcional.
- Banco local medido el 03/10 con la copia `Anterior.mdb` y los servicios web:
  **400/523 líneas elegibles al mismo precio (76,48 %)**, frente a 5/523 de base.
  434 exclusiones conservadas; 81 cercanas (58 por PVP actualizado después del
  presupuesto, no reproducible), 5 distintas, 37 sin valorar y 0 errores.
  Trece iteraciones con evidencia y ninguna igualdad perdida: Acabado2, cortes del
  snapshot, nTAcris, compacto, horas por unidad, comisión de cabecera, cotas y MO
  por categoría, mosquitera/tapajuntas, batiente, incremento sobre precio, acabado
  del vidrio, opciones por defecto y configuración GRUPO con medidas fraccionarias,
  catálogo de diseño compartido y representación explícita de U («SIN UNION»).
  [Historial, evidencia y pendientes](paridad/BANCO-CONTRASTE-2026-10-03.md).
  Catálogo reconstruido en Windows solo en `aluminior_real_test` (29 migraciones);
  precios y márgenes sin modificar. Los 31 GRUPO antes rechazados ya pasan la
  validación: 20 iguales y 11 aún sin valorar por causas distintas de configuración.
- Análisis de los resultados guardados: [97 pares modelo/serie](paridad/COBERTURA-MODELO-SERIE-2026-10-03.md)
  y [matriz de reglas](paridad/MATRIZ-COBERTURA-PRODUCTOR-2026-10-03.md).
  440/523 coinciden en artículos y cantidades; 436/523 también en cortes/unidad;
  360/523 coinciden simultáneamente en esos campos y precio. Acabados literales
  y funciones incompletas se separan; no es certificación de fabricación ni
  una nueva ejecución del banco. Denominador y exclusiones conservados.
- Comisión de cabecera (pestaña `Gastos`: `Comisión` % y `Sumar Comisión`) en la ficha
  del presupuesto. Migración `0027_presupuesto_gastos_comision` (tabla aparte, RLS) aplicada en
  `aluminior_real_test` y en Supabase (03/10). Sin
  ella la web lee comisión 0 y rechaza guardar otra. Con `Sumar Comisión`, el alta de
  estructura y el alta o edición de GRUPO aplican el factor al precio; el despiece
  queda en base y la copia arrastra los gastos. Artículos sin comisión (sin evidencia).
  Cambiar la comisión sumada con líneas de estructura o GRUPO valoradas se rechaza:
  no se revalora nada guardado hasta observar en Productor si recalcula.
- Desarrollo en Mac con Docker. En la base local `aluminior_test` se comprobaron el 02/10
  25 migraciones y RLS en las once tablas del motor; catálogo y estructuras
  vacíos. Es un antecedente de ese entorno/fecha, no el estado de producción.

## Qué falta: valoración

- Caso publicado A1 ejecutado el 09/10: 2O ELEGANTPVC 1200×540, L,
  VCG420AGS4, 5 h de colocación y tarifa 1; guardado/recarga/PDF coherentes.
  Repetido con `f6d5bcd`: 805,65 € total; dos piezas siguen sin coste.
  Los defaults de herraje añadieron 54,50 € al material; no se tocaron tarifas.
  Ni 652,24 € histórico ni 739,71 € anterior son objetivos impuestos.
- La web conserva la vía anterior si falta el catálogo. Tener 160 dibujos
  disponibles no significa que las 160 estructuras tengan precio completo.
- Ensayos locales fechados con catálogo cargado obtuvieron PVP con avisos para
  C2 y PC2; fijo 0, 2O y 1OFI siguieron incompletos en GMC400.
  Son observaciones anteriores, no una medición actual de producción.
- Falta contraste integral de artículos, medidas, herrajes, vidrio, mano de
  obra, tarifas y redondeo con iguales entradas en Productor.
  No hay aceptación general de precio ni fabricación.

## Riesgos

- El importador completo vacía tablas y puede destruir documentos.
  Usar únicamente la carga dirigida para el alcance autorizado.
- Un resultado incompleto conserva importe nulo y «Sin valorar»;
  no convertirlo en cero ni aceptar sumas parciales como precio completo.
- Los snapshots `FILA_CENTIMOS` y los acabados de artículo necesitan lectores
  compatibles. Una reversión requiere bloquear escrituras primero y preservar
  columnas/journal/líneas nuevas; restaurar sólo metadata/PVP afectados. Volver
  sólo a web antigua puede perder acabados en copias y eludir la contención
  de PVP plano. Ver [reversión](paridad/PUBLICACION-CLONERSOFT-2026-10-12.md#reversión-compatible).
- Diseños específicos, variantes y flujos sin evidencia siguen pendientes.
  Las capturas y salidas privadas mencionadas en informes pueden no existir
  en otra copia; no reconstruir evidencia ni asumir sus resultados.

## Siguiente paso

**No repetir (14/11/2026):** las 4 unidades de la [auditoría de presupuestos PDF](AUDITORIA-PRESUPUESTOS-PDF-2026-11-14.md): (1) `cotasEfectivasConDefecto` (`estructura_cotas.valor_por_defecto` cuando falta el símbolo, excepto `FI` en `1OFI`); (2) desbloqueo de `1OFI` estándar con `fiMm` cuando `catalogoDespieceCargado` está activo (`FILA_CENTIMOS`, contrastada con `Lin 492419`); (3) valoración de mosquiteras `M2` de familia `053` (`PSM001`–`PSM003`) por `metrajeSuperficie` cuando `precioEnTabla = false` y soporte de `precioUnitarioManual` en el alta de artículo/mosquitera; (4) respaldo de herraje de `1PCMA`/`1PMA` desde el catálogo de despiece, etiquetas `01-CONTADO`/`02-TRANSFERENCIA` y caché efímera de `leerCatalogoLinea` dentro de `valorarCerramiento`. Está en local, sin publicar.

**Hecho en local, sin publicar (09/11/2026):** primera observación de Javi. La búsqueda de cliente,
en el listado y en la cabecera del presupuesto, admite calle, nombre o apellidos, teléfono y código.
No hay columna de apellidos: están en `nombre`. No había módulo de facturas entonces; fecha (`12/03/2026`) y
precio (`1.200,50`) se buscan en el listado de presupuestos, que es el documento comercial que se
crea hoy. Un documento «sin valorar» no casa por precio. No rehacer esta búsqueda. No está en Render.
La observación siguiente, «no se seleccionan por cliente», queda en local: el listado filtra al elegir un
cliente y la ficha del cliente lista sus presupuestos. No se ha creado tabla nueva: calle, NIF y nombre
ya están en `clientes`; partir apellidos de las fichas importadas inventaría datos.

**Siguiente:** repetir en local las líneas que fallaban por acabado de accesorios, cota `FI` de `2OFI`, cargo `VARIOS`, `1PCMA` y PVP manual. No reabrir `GM487`/`GM492` ni el redondeo de `GM8787M`. No tocar `DATABASE_URL` de Render sin confirmación. Después, que Javi pruebe con el [tutorial](../Manual/TUTORIAL-JAVI.md) y devuelva observaciones
(`feat/ds3-hueco-panel` ya está en `main`); después, QA con sesión en producción de DG1, VA1, GR2,
PDF1, DS2 y DS3; luego contrastar el compacto/tapajuntas por elemento con un documento real de la 0016
y los 16 GRUPO con el patrón de GR2 y `caso-02155` de E2. No rehacer la mano de obra por cantidad
(demostrada con `nDoc 1132`) ni cambiar el redondeo de la comisión (residuo de `nDoc 887` documentado).
DS3 y panel del elemento (07/11/2026, rama `feat/ds3-hueco-panel` sobre `5196b30`): «Convertir
en hueco» (elemento invisible a 0 €, sin despiece, cuenta en medidas y uniones); panel del
elemento y campos de la línea en una fila; con un solo elemento no se repiten Perfiles/Vidrio.
Mover: en producción funcionaba; lo que lo bloqueaba eran medidas tecleadas sin pulsar
«Actualizar» (parecía texto). Ahora «Actualizar» es botón principal, Intro en una medida
actualiza sin enviar la línea y el intento de mover con cambios pendientes avisa. Ver la fila
DS3 del roadmap. No rehacerlo.
Un solo editor de línea a la vez: al editar una línea guardada se oculta el alta (sin perder lo
que tuviera a medias) y el «Editar» de las demás líneas queda desactivado; antes aparecían dos
configuradores en la página.
Etiquetas sin ambigüedad: «Perfiles del elemento» y «Vidrio del elemento» (excepción del elemento)
frente a «Serie» y «Vidrio» de la línea; «Horas de fabricación» y «Horas de colocación» (antes
«Fabricación (h)», «Colocación (h)», que se confundían con «Posición»). Al editar una línea, las
horas van en la misma fila que el resto de campos, como en el alta.
DS2 (06/11/2026): deshacer y rehacer de todo cambio del conjunto y mover también el primer
elemento dejando fijos a los demás; ver su fila del roadmap. No rehacerlo.
PDF1 (06/11/2026): el PDF escribe medidas, importes, cantidades y horas en formato español
(«970,0 × 1.999,5», «1.391,88 €»); ver su fila del roadmap. No rehacerlo.
E2 medido el 06/11/2026 en la 0016 con el banco local: `coincide` 26 → 33 de 176 GRUPO y
`union-otra-serie` 30 → 1 ([roadmap](../ROADMAP-PARIDAD-PRODUCTOR.md)).
Defecto del banco encontrado: `contraste-presupuestos.ts` termina con código 0 aunque la base no
responda (todos los GRUPO en `error-del-servicio`); comprobar el contenedor antes de leer un resultado.
No reimplementar la serie propia de la unión ni repetir M1, GR1 (motor del 02/11 y UI de cotas del 03/11; no rehacerla), E5 o E5b.
GR2 (unión que recorre varias piezas) está publicado el 05/11/2026 (`1040a92`) y su precio medido en local el mismo día (`coincide` 24 → 33 en 176 GRUPO de la 0016): no rehacer la regla ni la medición; quedan 16 GRUPO con el patrón ([roadmap](../ROADMAP-PARIDAD-PRODUCTOR.md)).
La ubicación de esas cotas en el panel es hipótesis; confirmarla en Productor queda para el equipo de la mochila.
La observación E1 por visión sigue en el equipo del titular
([§0](CONTINUAR-EN-WINDOWS.md#0-relevo-del-31102026-equipo-del-titular-con-visión));
no se reanuda desde este portátil. Los párrafos siguientes son antecedentes
fechados y no ordenan trabajo.

**Antecedente ClonerSoft/E1 local:** preparación física/condicional, layout/getters,
consumidor, declaraciones COM, receptores y cuerpos de control/reparto/totales
entregados en su alcance estático. Máscaras, tipos y contrato público de formato
ampliados el 17/10; empates/localización efectiva permanecen sin ensayo.
Proveedor `gaConfigDAL.Carga` y fallback condicionado del argumento BSTR `2`
seguidos en la [unidad de configuración](paridad/IMPLEMENTACION-CLONERSOFT-E1-2026-10-13.md#proveedor-de-configuración-y-argumento-2).
La [procedencia de la carga](paridad/IMPLEMENTACION-CLONERSOFT-E1-2026-10-13.md#procedencia-y-precedencia-del-índice-de-configuración)
ya está seguida en su alcance estático. La [unidad del índice](paridad/IMPLEMENTACION-CLONERSOFT-E1-2026-10-13.md#configuración-construcción-y-selección-del-índice)
continúa construcción y selección; no repetir `xConfig`, ordenación ni búsqueda.
La [continuación de claves](paridad/IMPLEMENTACION-CLONERSOFT-E1-2026-10-13.md#comparación-y-normalización-de-claves)
sigue inicializador del comparador y bifurcación del normalizador; no repetirlos.
La [unidad de fila y delegados](paridad/IMPLEMENTACION-CLONERSOFT-E1-2026-10-13.md#clave-de-fila-y-transformaciones-del-índice)
atribuye el cuerpo propio `x_Clave` y proveedor/slots de transformación; no repetirlos.
Los [predicados internos](paridad/IMPLEMENTACION-CLONERSOFT-E1-2026-10-13.md#predicados-internos-de-rellena)
quedan seguidos en su alcance estático; no repetirlos. La [frontera WCTMB](paridad/IMPLEMENTACION-CLONERSOFT-E1-2026-10-13.md#frontera-widechartomultibyte)
acredita contrato público y enlace candidato, sin demostrar resolución runtime.
Las [escrituras de estado](paridad/IMPLEMENTACION-CLONERSOFT-E1-2026-10-13.md#procedencia-del-estado-de-kernelbase)
ya están seguidas en su alcance condicionado. La escritura literal del selector
también queda seguida. El DWORD queda atribuido a `_RTL_USER_PROCESS_PARAMETERS.Flags`
`+0x8` mediante tipos x86 identificados. Inicialización local a 1 acreditada en
`0x4b2aa8f8`; entrega `0x4b2aa9df` y wrappers seguidos. Llamador Ex en
ncryptprov `0x1003da6a` y slot local `[EBP-0x64]` acreditados. Frontera archivada:
llamada importada NtCreateUserProcess `0x1003db34`; no se acredita continuidad
del contenido tras el helper intermedio ni conexión con el PEB consumidor.
Conversión efectiva, equivalencia,
prioridad de duplicados y valores runtime siguen abiertos.
Las cuatro escalas efectivas siguen sin demostrar. Después, entrada de agregados comerciales.
No repetir integración `fa32fba`, preparación, wrappers/getters, declaraciones,
WORD de tabla auxiliar, selector `rsTabla`, enlaces delegados, máscaras,
proveedor/argumento `2`, AbreRS/carga de lista o cuerpos ya seguidos.
Sin activar cargo ni operar G6.

**Equipo del titular, 31/10 (antecedente, no es el puntero):** Claude opera Productor por
visión según [CONTINUAR-EN-WINDOWS §0](CONTINUAR-EN-WINDOWS.md#0-relevo-del-31102026-equipo-del-titular-con-visión):
F1 (leer RED y locale), después R1 del [plan](paridad/PASO-E1-DESPUNTE.md#plan-r1-con-mochila-31102026),
y afinar Aluminior solo con regla demostrada.

**Windows, observación pendiente:** recepción y fuentes privadas → aceptación comercial P.2 con el
titular; investigación económica E1 desde G6-incidencia y E7 tras A4, según
[la guía](CONTINUAR-EN-WINDOWS.md). No repetir A3/A4 ni migraciones.

S3 verificado localmente y en GitHub Actions (`36a47f4`): 1.448 pruebas correctas,
una condicionada a CSV privado, seis recorridos, tipos, arquitectura y build; ver [evidencia y ejecuciones](paridad/MEDIDAS-Y-CI-2026-10-09.md#s3-validación-completa-de-los-paquetes-en-ci--09102026).
Pendiente registrado el 12/10 (histórico): matriz de P.6/P.7 — anchuras, zoom
200%, reduced motion y comparación humana. Los tramos locales del 18–19/10
figuran arriba; el 12/10 la continuidad entonces era comparación humana y recorrido
autenticado aislado autorizado. No es el puntero. C1/0031/0032/carga/publicación
y QA remoto completados el 12/10; no repetirlos. Teclado/búsqueda/foco de este
tramo están parcialmente publicados; su aceptación integral sigue abierta.

**A3 publicado/verificado el 09/10 en `a06cd4f`, con 0029 aplicada.** A4 publicado/verificado en `487feb1`: 0030 aplicada, conexiones renovadas y alta/edición/recarga/copia/PDF decimales comprobados en producción. A5 verificado en GitHub Actions (run 37971854995, seis recorridos correctos). D1 reconciliado localmente. [Informe](paridad/MEDIDAS-Y-CI-2026-10-09.md). E1 requiere observación aislada del original con alcance propio; la investigación interna de Windows está archivada. P.2 conserva aceptación comercial. S2 quedó verificado en local el 04/11/2026; no repetir la revalidación del 14/10.

Antecedente P.2: rama `codex/pdf-multipagina`, worktree `pdf-multipagina/Aluminior`, desde
`7ad0ee2`. P.2 publicado en `46c613d`; endpoint PDF 260009 comprobado sin escritura, 1 página / 805,65 €. Ese main quedó reconciliado el 13/10 con `origin/main` del 12/10; se conservan
las mejoras publicadas y la herramienta de propuesta, sin aplicar tarifas.

### Investigación económica conservada

Pendientes del [banco local](paridad/BANCO-CONTRASTE-2026-10-03.md): de los 31 GRUPO
de la iteración 13 quedan 8 con unión material de serie distinta, 1 con variantes
de vidrio por elemento, 1 con PVP ausente/ambiguo y 1 con bloqueo de acristalamiento.
E2 atiende los primeros: la unión ya guarda su propia serie y el banco la traslada
([evidencia y límites](paridad/EVIDENCIA-E2-UNION-SERIE-2026-10-19.md), 19–20/10,
local). Desde el 03/11 E2 está en `main` (`0a4958b`), medido en la 0016 el 06/11: las cifras
del 20/10 son del banco de la rama Codex, no de esta integración. Medido el 20/10 con base local y la copia autorizada: 407/523 líneas
iguales (77,82 %) frente a 400/523, GRUPO 30/45 y cero líneas con la causa de
serie de unión. Después, la [variante de acristalamiento por rango de la
serie](paridad/EVIDENCIA-VARIANTE-ACRISTALAMIENTO-2026-10-20.md) deja el banco
en 410/523 (78,39 %) y los GRUPO en 33/45, sin líneas bloqueadas por variantes
de vidrio por elemento. Después, la [omisión de junquillo sin fila](paridad/EVIDENCIA-OMISION-JUNQUILLO-2026-10-20.md)
deja las igualdades en 410/523 y baja sin valorar de 25 a 21: cuatro líneas
pasan a valoradas y ninguna a igual. No repetirla ni ajustar la tarifa para
cuadrarlas. Sigue pendiente la comparación lateral en Productor.
Las causas ya cerradas sin regla y su condición de reapertura están en
[CAUSAS-CERRADAS](paridad/CAUSAS-CERRADAS.md); consultarla antes de elegir
unidad y calcular el techo con `scripts/techo-de-causa.mjs`. El 21/10 se cerró
sin regla [la familia 112 de accesorios](paridad/EVIDENCIA-TUBOS-FAMILIA-112-2026-10-21.md),
tres líneas: la plantilla del tubo ofrece cuatro filas, el despiece guarda una y
los tres casos guardan tres distintas sin dato que lo determine. De las 21 sin
valorar, diez son el despunte de cabecera (E1, parado por la licencia) y solo
`caso-01869` y `caso-01944` quedan como unidades de una línea sin veredicto.
También quedan despunte de cabecera (10) y las observaciones en Windows.
La primera matriz está entregada; seguir la [lista de ensayos mínimos](paridad/ENSAYOS-MINIMOS-PRODUCTOR-2026-10-03.md):
despunte, unión de otra serie, comisión, tapajuntas, compacto, acristalamiento y
fracciones. Coordinar con la conversación de visión antes de operar 0017 u
obtener una copia. Verificar una regla antes de corregir el motor y repetir el
banco conservando igualdades/exclusiones.

**Ensayo económico E1 — despunte (antecedente, no es el puntero),** según el [procedimiento preparado](paridad/PASO-E1-DESPUNTE.md).
En curso: [manual y contraste guardado del 04/10](paridad/EVIDENCIA-E1-DESPUNTE-2026-10-04.md)
acreditan la resta de costes en 13 documentos positivos con detalle de otra
copia Windows; ocho discrepancias y un cargo sin detalle se conservan.
La huella difiere de la del banco; no sustituye su medición ni resuelve sus diez
candidatas. Motor y UI no cambiaron en aquella observación. No repetir esa investigación; comprobar
evidencia posterior. A–F conservados: C2 GMC400 1500×1150, VCG4 y acabado L;
segunda línea por duplicación. Recálculo sustituye el cargo; repetición y
reapertura conservan resultado. Copia privada F de 0017 verificada y lector
específico, trece pruebas y typecheck dirigido. Margen GID 0,01 % sobre coste
explica residuo B/D de 0,02 €. Complementario G1–G5 verificado: segunda C2
1200×1150 añadida desde configurador después del cargo, sin heredarlo ni
repartirlo automáticamente; primer precio y cargo se conservan hasta recálculo.
Mismos parámetros sustituyen el cargo y reparten por bases sin cargo anterior,
frente a reparto igual o precios cargados. F9/reapertura conserva la proyección
técnica completa. Datos privados en output/e1-despunte/complementario-20261004.
Las tres políticas de redondeo coinciden en G4. Variante 1207×1150 con
propiedades verificadas produjo error de opciones/SessionFactory y tercer
GRUPO, sin sustituir segunda C2; G6-incidencia conservada, sin nuevo despunte.
La propuesta del 04/10 de retirar el tercer GRUPO queda histórica e inactiva.
El 19/10 el siguiente entonces era empresa sintética nueva con RED/locale y predicciones
discriminantes; no modificar G6. Las dos líneas previas siguen idénticas a
G4/G5. No repetir A–F, G1–G5 ni diagnóstico
GID. Descuentos cero/cantidad 1 no discriminan base bruta/neta. E1 sigue En
curso; cargo presupuestario y banco conservados. El subcontrato físico local
del 13/10 se registra por separado arriba. Retirar instrucciones agotadas y preservar
evidencia al completar cada etapa.

Comisión sí está en Gastos. Los campos de horas de fabricación/colocación están
en el alta de estructura (`campos-alta.tsx`) y se transmiten a la valoración por
unidad (`lineas/alta-linea.ts`); GRUPO conserva ajustes por línea. Los accesorios
tienen valoración de catálogo, pero no se afirma cobertura integral de sus
controles UI sin aceptación. La carga de producción informada ya incluye
0025/0026; la vía anterior se conserva para entornos sin catálogo completo.
La aceptación del recorrido A1 con las correcciones publicadas quedó verificada
el 09/10; no equivale a paridad integral de precio ni fabricación. D1: ficha de acceso de July reconciliada localmente el 09/10 con evidencia A4/0030;
sin sync ni recepción Windows acreditados.

## Enlaces

- [Roadmap y reglas de mantenimiento](../ROADMAP-PARIDAD-PRODUCTOR.md).
- [Investigación económica E1: despunte](paridad/PASO-E1-DESPUNTE.md).
- [E1: evidencia parcial y diagnóstico reproducible](paridad/EVIDENCIA-E1-DESPUNTE-2026-10-04.md).
- [Cobertura, reglas y fuentes](paridad/MATRIZ-COBERTURA-PRODUCTOR-2026-10-03.md).
- [Ensayos mínimos pendientes](paridad/ENSAYOS-MINIMOS-PRODUCTOR-2026-10-03.md).
- [Integración, cargador y verificación del motor](paridad/INTEGRACION-MOTOR-CATALOGO-2026-10-02.md).
- [Catálogo visual y observaciones](paridad/CATALOGO-REAL-2026-10-02.md).
- [Mapa y criterios de paridad](paridad/PARIDAD-PRODUCTOR.md).
- [Arquitectura](../ARQUITECTURA.md) · [Contrato](../AGENTS.md).
- [Índice: evidencia e histórico](INDICE-DOCUMENTACION.md).
- [PostgreSQL local y pruebas](../packages/db/README.md).
