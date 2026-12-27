# Contrato de facturas: origen, numeración y anticipos

23/12/2026 · **Aprobado por Sergio el 23/12/2026**, con el albarán como documento propio. **F1, F2 y F3 hechas y publicadas** (apartados 10 a 12; F3 con el PR #6 el 26/12/2026). F4 hecha en local el 27/12/2026, sin publicar (apartado 13). Tarea T2 del [relevo](../RELEVO-CODEX-2026-12-23.md).

Fuente: copia de la 0016 del 23/12, en solo lectura: 233 facturas de 2026, 182 albaranes, 13 pedidos, 693 presupuestos, 120 apuntes de cobro a cuenta y 233 vencimientos. Además, el manual de Productor (5.3.2 a 5.3.5). No se ha emitido ni modificado ningún documento.

## 1. Lo que cambia respecto a lo supuesto

1. **La factura sale de un albarán**, no del presupuesto ni del pedido. Aluminior no tiene hoy albaranes ni pedidos de venta.
2. **Hay dos clases de anticipo.** En 44 facturas el dinero recibido solo rebaja lo pendiente de cobrar. En una, la 260232, el anticipo se había facturado antes y se descuenta de la base con la línea `CAC`.

## 2. Flujo demostrado

```text
Presupuesto ──(177)──────────────► Albarán ──(180)──► Factura ──► Vencimiento
     └──(13)──► Pedido ──(5)──────►    ▲                 ▲
                                       │                 └── a mano (52) o de anticipo (1)
```

| Hecho | Evidencia |
|---|---|
| Un albarán va a una sola factura y una factura tiene como mucho un albarán | 180 facturas con uno, 53 sin ninguno; ninguna con dos |
| El albarán copia el presupuesto completo | 177 de 177 con la misma base; ningún presupuesto con dos albaranes |
| La factura copia las líneas del albarán | 179 de 179 con el mismo subtotal |
| Suelen llevar la misma fecha | 178 de 179; la otra es posterior |
| El descuento puede cambiar al facturar | 177 de 179 iguales; en las facturas 260100 (15 % → 0) y 260139 (0 → 50 %) cambió |
| Se factura a mano, sin documento de origen | 52 facturas |
| El presupuesto aceptado guarda su destino | 176 «Albarán», 13 «Pedido» |

El manual permite también juntar varios albaranes, pasar parte de las cantidades, factura resumida y facturar a origen. En 2026 no hay ningún caso.

## 3. Campos

**Cabecera:** número, serie, fecha, cliente con sus datos fiscales **copiados** en la factura, obra, tarifa, forma de pago, descuento, base, tipo y cuota de IVA, total, recibido a cuenta y albarán de origen. En 2026 no se han usado recargo, retención, pronto pago ni deducción anterior: siempre valen 0.

**Líneas:** las del albarán, con su detalle de cerramientos, el número de albarán en cada una y delante una nota de cantidad 0 por cada documento de origen:

- `Pedido Nº 260001  Fecha: 03/12/2026   Ref/Obra: …` (solo si hubo pedido)
- `Presupuesto Nº 260632 Rev. 0  Fecha: 26/11/2026   Ref/Obra: …`

**Importes**, comprobado en las 233 facturas sin excepción: suma de líneas → descuento redondeado → base → IVA redondeado → total. En las 753 líneas principales el importe es cantidad × precio redondeado.

**IVA:** 227 facturas al 21 % y 6 al 0 %. No consta el motivo del 0 %.

## 4. Numeración

- Año en dos cifras y cuatro de orden: `260001`. Contador propio por tipo de documento y serie; la serie B antepone `B`, sin uso en 2026.
- Facturas 260001–260233: sin huecos, sin repetidos y con fecha nunca anterior a la de la factura previa.
- Albaranes: un hueco (260137) y dos inversiones de fecha. Ahí la serie no es estricta.
- Para Aluminior: reservar el número al emitir, dentro de la misma transacción, y rechazar una fecha anterior a la última factura de la serie. Un borrador no consume número.

## 5. Cobros a cuenta y anticipos

El cobro se apunta en un documento y Productor lo **copia** al siguiente: presupuesto → pedido → albarán → factura. Cada copia recuerda de cuál viene (65 de 120 son copias, todas con el mismo importe). «Recibido a cuenta» es siempre la suma de esos apuntes.

### 5.1 Anticipo sin factura (44 facturas)

La base, el IVA y el total no cambian. El vencimiento vale **total − recibido**. Ejemplo, 260226: total 2.278,45 €, recibido 2.278,46 €, vencimiento −0,01 €.

### 5.2 Anticipo facturado (un caso)

| Paso | Documento | Importe |
|---|---|---:|
| Cobro apuntado en el presupuesto | 260632 | 969,85 € con IVA |
| Factura del anticipo, línea `CAC` de cantidad 1 | 260225 | base 801,53 + IVA 168,32 = 969,85 € |
| El cobro queda ligado a esa factura y se copia | pedido 260001, albarán 260182 | 969,85 € |
| Factura final, líneas de 1.603,05 y 99,00 € | 260232 | 1.702,05 € |
| Línea `CAC` de cantidad −1 | 260232 | −801,53 € |
| Base, IVA y total | 260232 | 900,52 + 189,11 = 1.089,63 € |
| Vencimiento | 260232 | 1.089,63 €, el total |

- La base del anticipo es el cobro entre 1,21: 969,85 / 1,21 = 801,5289 → 801,53 €.
- Aunque la cabecera de la 260232 muestra 969,85 € recibidos, el vencimiento **no los vuelve a restar**.
- Control: 969,85 + 1.089,63 = 2.059,48 €, el total del pedido.
- Textos: `COBRO A CUENTA SEGÚN Presupuesto, Nº 260632,FECHA 26/11/2026, OBRA …` y `COBRO A CUENTA SEGÚN Factura de Venta, Nº 260225,FECHA 03/12/2026, OBRA …`.

### 5.3 Vencimientos

Un vencimiento por factura, a un día, en las 233. Solo uno figura cobrado: el control de cobro casi no se usa, así que «PENDIENTE» no demuestra que se deba dinero.

## 6. Hipótesis y preguntas

| Punto | Estado |
|---|---|
| Que Productor inserte solo la línea `CAC −1` al facturar el albarán | Hipótesis; hay un caso y no se ha visto la pantalla |
| Cuándo se factura un anticipo y cuándo solo se apunta | Decisión del titular; en 2026, una factura frente a 44 |
| Varios anticipos facturados, o anticipo con IVA distinto del 21 % | Sin evidencia |
| Descuento general y línea `CAC` a la vez | Sin evidencia: ninguna factura con cobro a cuenta lleva descuento |
| Pedidos 260010 y 260012 con destino «VARIOS» | Sin explicar; quizá paso por líneas |
| Rectificativas | Ninguna en 2026; existen tres motivos, uno «PAGO A CUENTA NO DESCONTADO» |
| Motivo de las seis facturas al 0 % | Preguntar al titular |
| Aspecto del impreso | No comparado |

## 7. Requisito legal

Los programas de facturación deben adaptarse al reglamento VERI\*FACTU ([RD 1007/2023](https://www.boe.es/buscar/act.php?id=BOE-A-2023-24840), última modificación publicada el 25/11/2026). Ya no rige el plazo del 1 de enero de 2027: ahora se remite a la letra b) de la disposición final cuarta del [RD 238/2026](https://www.boe.es/buscar/act.php?id=BOE-A-2026-7295), **24 meses desde que entre en vigor la orden ministerial de la factura electrónica**. La prensa lo sitúa en octubre de 2028; esa orden no se ha comprobado aquí, así que la fecha exacta queda pendiente.

Productor tiene vacías en esta copia sus tablas de registro de facturación. Hasta aclararlo, las facturas de Aluminior serían solo **ensayo local**: no deben entregarse a clientes ni sustituir a las de Productor. Conviene que lo confirme la asesoría.

## 8. Casos de aceptación

| Factura | Origen | Base | IVA | Total | Recibido | Vencimiento |
|---|---|---:|---:|---:|---:|---:|
| 260224 | albarán 260175, presupuesto 260082 | 2.650,00 | 556,50 | 3.206,50 | 0 | 3.206,50 |
| 260225 | anticipo del presupuesto 260632 | 801,53 | 168,32 | 969,85 | 0 | 969,85 |
| 260226 | albarán 260176, presupuesto 260579 | 1.883,02 | 395,43 | 2.278,45 | 2.278,46 | −0,01 |
| 260227 | albarán 260177, pedido 260012, presupuesto 260613 | 612,09 | 128,54 | 740,63 | 740,64 | −0,01 |
| 260228 | albarán 260178, pedido 260003, presupuesto 260636 | 2.303,06 | 483,64 | 2.786,70 | 0 | 2.786,70 |
| 260229 | albarán 260179, pedido 260013, presupuesto 260384 | 2.113,10 | 443,75 | 2.556,85 | 0 | 2.556,85 |
| 260230 | albarán 260180, pedido 260010, presupuesto 260617 | 692,31 | 145,39 | 837,70 | 0 | 837,70 |
| 260231 | albarán 260181, presupuesto 260559 | 4.675,40 | 981,83 | 5.657,23 | 0 | 5.657,23 |
| 260232 | albarán 260182, pedido 260001, presupuesto 260632 | 900,52 | 189,11 | 1.089,63 | 969,85 | 1.089,63 |
| 260233 | albarán 260183, presupuesto 260657 | 140,00 | 29,40 | 169,40 | 0 | 169,40 |

Además: no facturar dos veces un albarán; dos altas a la vez no repiten número ni dejan hueco; cambiar después el presupuesto o el cliente no altera la factura; un anticipo no se descuenta dos veces; una línea sin valorar impide emitir, nunca cuenta como 0 €.

Corrección del 23/12: 260229 y 260230 pasaron por pedido, aunque la factura solo lleva la nota del presupuesto. F1 reproduce importes y nota, no ese paso (F3).

Los presupuestos de origen de F1 ya están en local (apartado 10); faltan los de F2 a F4. Hay que crearlos desde la interfaz; una factura con importes copiados a mano no demuestra el cálculo de sus ventanas.

## 9. Partición propuesta

| Entrega | Contenido | Se acepta con |
|---|---|---|
| F1 (hecha en local) | Albarán desde presupuesto completo y factura desde albarán: numeración, copia de datos y líneas, notas de origen | 260224, 260229, 260230, 260231 y 260233 |
| F2 | Cobros a cuenta sin factura y vencimiento | 260226 |
| F3 (hecha en local) | Pedido entre presupuesto y albarán | 260227 y 260228 |
| F4 (hecha en local) | Anticipo facturado y línea `CAC` | 260225 y 260232 |
| F5 | Factura a mano, listado y PDF | Una factura sin origen; impreso comparado |
| F6 | Rectificativas y registro legal | Según asesoría; previo a emitir de verdad |

Fuera de esta propuesta: paso parcial, varios albaranes por factura, factura resumida, facturación a origen, remesas y contabilidad. F1 a F4 necesitan migraciones, que se revisarán en cada entrega.

**Decisión tomada (23/12/2026):** Aluminior tendrá albarán como documento propio, como Productor. Se descarta facturar directamente desde el presupuesto: se aparta de Productor y complica los cobros copiados y el paso por pedido.

## 10. F1: resultado en local, 23/12/2026

Las cinco facturas se hicieron en la web local (presupuesto → albarán → factura), con un cliente ficticio. Base, IVA y total son iguales a los de Productor en las cinco.

| Productor | Presupuesto local | Factura local | Base | Total | De dónde sale el importe |
|---|---|---|---:|---:|---|
| 260224 | 260011 | 260001 | 2.650,00 | 3.206,50 | Tres `VARIOS` tecleados, como en Productor |
| 260229 | 260015 | 260002 | 2.113,10 | 2.556,85 | **PVP manual que Productor no lleva**: el cálculo da 2.120,73 |
| 260230 | 260013 | 260003 | 692,31 | 837,70 | `C2` por cálculo (512,31) y `VARIOS` tecleado (180,00) |
| 260231 | 260014 | 260004 | 4.675,40 | 5.657,23 | PVP manual, también en Productor; el cálculo da 2.043,43 por unidad frente a 2.337,70 |
| 260233 | 260012 | 260005 | 140,00 | 169,40 | `VARIOS` tecleado, como en Productor |

**Diferencia del 260384 (+7,63 €).** Con las medidas de fabricación de Productor, el motor da 2.113,10 € y sus nueve elementos coinciden. La diferencia nace al dibujarlo: el tubo vertical `GMU038` junto a la puerta toca tres piezas. La web lo prolonga 2.500 mm y quita 30 mm a cada pieza (regla GR2). Productor lo cortó a 1.470 mm, quitó 15 mm a cada una de las dos piezas de la fila superior y ninguno al panel inferior. Es un solo caso: no se ha cambiado la regla.

**Implementado:** migración `0040_albaranes_facturas` (solo en las bases locales), `packages/core/src/facturacion`, `packages/web/lib/facturacion` y las pantallas `Albaranes` y `Facturas`. El presupuesto pasa a `ACEPTADO` y deja de editarse. Un presupuesto da un solo albarán, y un albarán una sola factura. La factura no admite fecha anterior a su albarán ni a la última de su serie.

**Decisiones de Sergio:** el despiece se lee de la línea del presupuesto; sin NIF se avisa, pero se puede emitir; F1 no permite deshacer ni borrar albaranes o facturas.

**Hipótesis sin comprobar en Productor:** los textos «Pasar a albarán», «Crear albarán», «Facturar» y «Emitir factura»; que la factura tome los datos fiscales de la ficha del cliente y no del albarán; y qué estados del presupuesto permiten pasarlo. No se ha comparado la pantalla con Productor. El impreso y el cambio de descuento al facturar no están hechos.

## 11. F2: cobros a cuenta y vencimiento, 25/12/2026

**Esquema aprobado por Sergio, F2 hecha en local el 25/12/2026 y publicada el 26/12 (`763c2d5`).**

### Resultado: la 260226, desde la interfaz

| Dato | Productor | Aluminior |
|---|---|---|
| Base | 1.883,02 | 1.883,02 |
| IVA 21 % | 395,43 | 395,43 |
| Total | 2.278,45 | 2.278,45 |
| Recibido a cuenta (09/11/2026) | 2.278,46 | 2.278,46 |
| Vencimiento | 05/12/2026, −0,01 | 05/12/2026, −0,01 |

- Recorrido: presupuesto, cobro, albarán y factura del 04/12/2026, con cliente ficticio. El cobro se apuntó una sola vez y se copió al albarán y a la factura. Al reabrir los tres documentos, los datos siguen iguales. Visto en escritorio y a 375 px.
- **No prueba el cálculo de ventanas:** las dos líneas llevan PVP manual, 1.393,34 y 2 × 244,84, también en Productor. No se pusieron las horas ni el cajón de persiana de la descripción original.
- Pruebas: core 1.309/1.309; db 56/56; web sin base 849/849; web con base 356/357, y la restante (herrajes, límite de 5 s) pasa al repetirla sola. Controles negativos: sin copiar los cobros al albarán caen 4 de 15; sin el bloqueo del documento, 2 de 15.

### Publicación, 26/12/2026

- Migración `0042` aplicada en Supabase con autorización de Sergio, antes del código: 43 de 43 registradas, tablas nuevas vacías, con RLS y sin acceso para `anon` ni `authenticated`. Siguen los 49 presupuestos y 137 líneas.
- Respaldo previo: `export_datos/respaldos/supabase-antes-0042-20261226` (datos de `public` y registro de migraciones; restaurado en local sin diferencias).
- Render en marcha con `763c2d5`. Comprobado solo leyendo: tres fichas de presupuesto con «Cobros a Cuenta», Albaranes y Facturas sin errores. No se creó ningún documento en producción.

### Evidencia añadida (misma copia del 23/12)

- De los 120 apuntes, 55 son originales: 28 en presupuesto, 6 en pedido, 9 en albarán y **12 directamente en la factura**. Los otros 65 son copias con el mismo importe y fecha, y ningún apunte se copia dos veces.
- Tres de esos 12 tienen fecha posterior a la factura (dos en la 260099, uno en la 260227) y también rebajan el vencimiento.
- `Vencimiento = total − recibido` se cumple en 232 de 233 facturas; la excepción es la 260232 (F4). Los 233 vencen un día después de la factura.
- Todos los importes son positivos. Dos facturas tienen cobrado un céntimo más que el total: no se debe rechazar.
- Casi todos los documentos llevan un solo apunte; tres llevan dos (un pedido y dos facturas).

### Tablas

`cobros_a_cuenta`

| Columna | Tipo | Regla |
|---|---|---|
| `id` | uuid | Clave |
| `presupuesto_id`, `albaran_id`, `factura_id` | uuid | Exactamente una informada; no permite borrar el documento |
| `fecha` | date | Obligatoria |
| `importe` | numeric(14,2) | Mayor que 0 |
| `origen_id` | uuid | Apunte del que se copió; único, para no copiarlo dos veces |
| `creado_en`, `creado_por` | timestamptz, text | Como en F1 |

`facturas_vencimientos`

| Columna | Tipo | Regla |
|---|---|---|
| `id` | uuid | Clave |
| `factura_id` | uuid | Factura |
| `orden` | integer | Único por factura; F2 crea solo el 1 |
| `fecha` | date | Fecha de factura + 1 día |
| `importe` | numeric(14,2) | Total − recibido; puede ser 0 o negativo |

Las dos con RLS y sin acceso para `anon` ni `authenticated`. La migración crea además el vencimiento de las facturas que ya existan. No cambia columnas de otras tablas. «Recibido a cuenta» se suma de los apuntes, no se guarda aparte.

### Comportamiento

- Se apunta en el último documento de la cadena. Al crear el albarán y la factura, los apuntes se copian en la misma transacción.
- Un cobro apuntado en la factura recalcula su vencimiento.
- Base, IVA y total no cambian.

- Un presupuesto con cobros no se puede eliminar hasta quitarlos.

**Decisiones aprobadas por Sergio, no observadas en Productor:** un apunte original se puede eliminar mientras su documento no haya pasado al siguiente, y una copia no; `ABONADO` del presupuesto no crea ningún cobro, porque no guarda importe.

**Hipótesis, sin observar en Productor:** impedir el borrado de un presupuesto con cobros.

**Fuera de F2:** marcar vencimientos como cobrados, pedido (F3), anticipo facturado (F4) y copiar los cobros al copiar o revisar un presupuesto (Productor lo ofrece como opción `Copiar cobros a cuenta`; Aluminior no los copia).

## 12. F3: pedido entre presupuesto y albarán, 26/12/2026

**Esquema aprobado por Sergio. Hecha (`e6f468b`) y publicada el 26/12/2026 con el PR #6; la `0043` está en Supabase.**

### Resultado: 260227 y 260228, desde la interfaz

| Dato | 260227 Productor | Aluminior | 260228 Productor | Aluminior |
|---|---:|---:|---:|---:|
| Base | 612,09 | 612,09 | 2.303,06 | 2.303,06 |
| IVA 21 % | 128,54 | 128,54 | 483,64 | 483,64 |
| Total | 740,63 | 740,63 | 2.786,70 | 2.786,70 |
| Recibido | 740,64 | 740,64 | 0 | 0 |
| Vencimiento | 10/12/2026, −0,01 | 10/12/2026, −0,01 | 15/12/2026, 2.786,70 | 15/12/2026, 2.786,70 |

Recorrido: presupuesto, pedido, albarán y factura, con las fechas de Productor en los tres últimos y un cliente ficticio (`QAF3`). En la 260227, 370,32 € se apuntaron en el presupuesto (24/11) y 370,32 € en la factura (10/12). La factura de la 260227 y su pedido se reabrieron sin cambios; el pedido se vio también a 375 px.

**De dónde sale cada importe**

| Línea | Importe | Origen |
|---|---:|---|
| 260228, tres `C2` `GMC400` (3 × 469,89; 452,29; 441,10) | 2.303,06 | Cálculo, con 6 h de colocación por ventana introducidas. Sin PVP manual |
| 260227, `COM005` 1.760 × 1.825 | 462,09 | 270,27 por cálculo y **191,82 tecleados** en `Cargo VARIOS`: 150,00 que también se teclearon en Productor y 41,82 de la guía `GM653`, que Productor calcula |
| 260227, `VARIOS` (motor) | 150,00 | PVP manual, también en Productor |

**Límite hallado:** Aluminior no valora como artículo suelto un perfil por metros (`GM653`, `VS`, 2 × 1.550 mm). La línea queda «sin valorar» e impide crear el pedido; no cuenta como 0 €. No se ha corregido: es valoración, no pedido. Comprobado después: en Productor esa guía es un cargo adicional de la persiana, no un artículo suelto; resuelto en local el 26/12/2026 en la tarea T10 del [relevo](../RELEVO-CODEX-2026-12-23.md): la persiana da 462,09 € con la guía por cálculo.

**Diferencias que no son de importe:** la numeración es la local; la fecha del presupuesto en la nota de origen es la del día del ensayo, porque la interfaz no permite elegirla; y la descripción de `COM005` es la del catálogo, no el texto escrito en Productor.

### Evidencia (copia del 23/12, solo lectura)

- 13 pedidos (260001–260013), cada uno de un solo presupuesto; 5 pasaron a albarán. En 12 de 13 las líneas son iguales a las del presupuesto; el 260001 lleva además una línea de 99 €.
- Cobros: 4 copiados del presupuesto, 6 originales en el pedido y 2 copiados de pedido a albarán. En el 260012 se cobraron 370,31 € después de pasarlo a albarán y ese apunte no llegó a la factura.
- Las fechas de los pedidos no siguen el orden de sus números. En dos casos el presupuesto no tenía cliente y el pedido sí.
- El manual solo confirma los botones «De Presup.» y «De Pedido» y que se puede pasar una parte.

### Tablas, migración `0043_pedidos`

- `pedidos` y `pedidos_lineas`: mismas columnas que `albaranes` y sus líneas, con `presupuesto_id` único. RLS y sin acceso para `anon` ni `authenticated`.
- `albaranes.pedido_id`: opcional y único; la base exige que pedido y albarán sean del mismo presupuesto. `albaranes_lineas.linea_pedido_id` guarda la línea de origen.
- `cobros_a_cuenta.pedido_id`: sigue habiendo exactamente un documento por apunte, ahora entre cuatro.

### Decisiones aprobadas por Sergio

- El pedido es opcional y de solo lectura. Si existe, el albarán solo puede salir de él.
- No se exige orden de fechas entre pedidos; el albarán no puede ser anterior a su pedido.
- Los cobros del pedido se cierran al pasar a albarán. Es una desviación de Productor, para que ningún cobro se quede fuera de la factura.
- El albarán lleva siempre la nota del pedido y la del presupuesto. En la 260229 y la 260230 Productor no puso la del pedido; no se sabe por qué. Solo afecta al texto.
- Añadir líneas al pedido (los 99 € de la 260232) queda para F4.

### Pruebas

- Core 1.312/1.312; db 56/56; etl 115, con 1 omitida; web 893/893 sin base y 326/326 con base. Tipos sin errores y arquitectura con 0 infracciones.
- Controles negativos, con el código restaurado después: no copiar los cobros al pedido, ignorar el pedido en el albarán directo, no comprobar la fecha y quitar el bloqueo del pedido hacen fallar 1, 4, 1 y 1 pruebas.
- Los bloques web comparten por defecto `aluminior_test`, aunque no se indique `TEST_DATABASE_URL`: no lanzar a la vez dos que incluyan las mismas pruebas con base, porque se pisan los números.

### Sin verificar

- No se ha comparado la pantalla de pedidos con Productor. Los textos «Pasar a pedido» y «Crear pedido» son nuestros.
- Qué significa el destino «VARIOS» de los pedidos 260010 y 260012.
- Paso parcial de un pedido: el manual lo permite, no aparece en los datos de 2026 y no está hecho.
- La 260229 y la 260230 se hicieron en F1 sin pasar por pedido; no se han repetido.

## 13. F4: anticipo facturado, 27/12/2026

**Esquema y sus tres reglas aprobados por Sergio el 27/12/2026. Hecha en local, rama `f4-anticipos`, con commit en la rama, sin publicar. La `0044` está solo en las bases locales.**

### Resultado: 260225 y 260232, desde la interfaz

| Dato | 260225 Productor | Aluminior | 260232 Productor | Aluminior |
|---|---:|---:|---:|---:|
| Base | 801,53 | 801,53 | 900,52 | 900,52 |
| IVA 21 % | 168,32 | 168,32 | 189,11 | 189,11 |
| Total | 969,85 | 969,85 | 1.089,63 | 1.089,63 |
| Recibido | 0 | 0 | 969,85 | 969,85 |
| Vencimiento | 969,85 | 969,85 | 1.089,63 | 1.089,63 |

Recorrido: presupuesto 260011 (`VARIOS` 1.603,05 con PVP manual, como en Productor), cobro de 969,85, factura de anticipo 260003, pedido 260003 con la línea de 99,00 (total 2.059,48, igual que Productor), albarán 260003 y factura 260004; cliente ficticio `QAF3`. Listado y factura final reabiertos; 375 px sin desbordamiento.

**Diferencias que no son de importe:** numeración local; fechas del 27/12/2026, porque la serie local ya tenía una factura del 14/12; y la descripción de la primera línea es la del artículo `VARIOS`, no el texto escrito en Productor.

### Evidencia (copia del 23/12, solo lectura)

- La 260225 tiene una sola línea, `CAC` de cantidad 1, sin notas: `COBRO A CUENTA SEGÚN Presupuesto, Nº 260632,FECHA 26/11/2026, OBRA CRISTALES`.
- La 260232 lleva las dos notas, dos líneas `VARIOS` con PVP manual (1.603,05 y 99,00) y la `CAC` de cantidad −1: `COBRO A CUENTA SEGÚN Factura de Venta, Nº 260225,FECHA 03/12/2026, OBRA CRISTALES`.
- El apunte facturado y sus tres copias señalan a la 260225.

### Migración `0044_anticipos`, sin tablas nuevas

- `facturas.albaran_id` opcional y `facturas.cobro_anticipo_id` único; la base exige exactamente uno de los dos.
- `facturas_lineas`: tipo `ANTICIPO` (código `CAC`, cantidad 1 o −1) y `anticipo_factura_id`, obligatorio en la de −1 y único.
- `pedidos_lineas` y `albaranes_lineas`: admiten la línea añadida en el pedido (artículo con PVP manual, sin línea de presupuesto).

### Comportamiento aprobado

- `Facturar anticipo` está en cada cobro original de presupuesto, pedido o albarán. Base = cobro / (1 + IVA), redondeada.
- La factura del albarán inserta una línea `CAC` −1 por cada anticipo.
- El vencimiento no vuelve a restar el cobro ya facturado.
- Un cobro facturado no se elimina, y uno que ya está en una factura no se factura como anticipo.
- La línea añadida al pedido (`Añadir línea`) se escribe a mano, recalcula los totales y solo se admite antes del albarán.

### Añadido al implementar, sin observar en Productor

- Tampoco se deja si el anticipo supera la base del documento o si la factura sería de otro cliente. Se comprueba ya al facturar el anticipo y al crear el pedido o el albarán, para no dejar un albarán que luego no se pueda facturar.
- Un presupuesto rechazado o anulado no factura anticipos.
- La línea añadida lleva el código `VARIOS`, como la de la 260232.
- En un cobro de pedido o albarán el texto de la `CAC` dice `Pedido` o `Albarán`. Los textos `Facturar anticipo`, `Añadir línea` y `Guardar línea` son nuestros.

### Reglas sin observar en Productor

- La línea `CAC` −1 se inserta sola (apartado 6).
- Se rechaza el anticipo con descuento general o si el IVA no coincide: no hay ningún caso.
- Con algunos importes, base más IVA queda a un céntimo del cobro (100,00 da 99,99). No hay caso que diga qué hace Productor.

### Revisiones y copias (decidido por Sergio el 27/12/2026, sin observar en Productor)

Al revisar o copiar un presupuesto no pasan sus cobros, así que facturar la revisión cobraba dos veces el anticipo. Ahora se impide:

- Si un presupuesto tiene un anticipo facturado, sus revisiones y las copias que salen de él (también las copias de sus revisiones) no pasan a pedido, albarán, factura ni factura de anticipo. El mensaje dice desde qué presupuesto y revisión seguir.
- El orden contrario: no se factura el anticipo si otra revisión del mismo número ya tiene pedido o albarán.
- El anticipo de una copia no bloquea al presupuesto del que salió.
- Una revisión se reconoce por número y serie. `Copiar como nuevo` necesita la migración `0045_presupuesto_copia` (`presupuestos.copiado_de_id`), solo en las bases locales. Las copias hechas antes no quedan enlazadas; en producción no hay anticipos facturados.
- Al borrar una copia intermedia, las suyas pasan a colgar de su origen.

Consecuencias: una copia usada para **otro trabajo** tampoco se puede facturar si el original tiene anticipo (hay que hacer un presupuesto nuevo). El presupuesto del anticipo se sigue modificando como siempre mientras esté pendiente, sin pedido ni albarán; después solo se añaden líneas en el pedido.

Pruebas: ocho controles negativos, los ocho detectados. No se ha probado en el navegador; el rechazo sale por el mismo mensaje que los demás.

### Pruebas

- Core, db, ETL (con sus bases propias, sin fijar `TEST_DATABASE_URL`) y web (156 archivos sin base y 66 con base) correctas. Tipos sin errores y arquitectura con 0 infracciones.
- Siete controles negativos, los siete detectados, con el código restaurado después: no bloquear los apuntes al facturar, volver a restar el cobro facturado, no restar el anticipo, no comprobarlo en pedido y albarán, eliminar un cobro facturado, añadir línea con albarán y facturar un cobro que ya está en factura.

### Límites

- Copiar o revisar un presupuesto no copia sus cobros (F2). Con anticipo facturado, la revisión o copia no se puede facturar (arriba).
- La línea añadida al pedido no se puede quitar ni editar.
- No hay rectificativas (F6): una factura de anticipo emitida por error no se puede deshacer.
- No se ha comparado ninguna pantalla con Productor.
