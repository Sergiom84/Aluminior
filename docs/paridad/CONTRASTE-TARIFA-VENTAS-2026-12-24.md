# Tarifa de venta contrastada con las ventas de 2026 — 24/12/2026

Fuente: Excel «Presupuestos 2026 - datos y costes» (671 presupuestos, 4.088 elementos,
162.180 piezas; leído de una copia de la 0016 el 24/12) y 36 informes de coste en PDF
(`260637`–`260672`). Son datos privados: no se versionan. Estado: contraste hecho;
**producción sin cambiar**.

## Método

Precio de cada elemento = suma de metraje × PVP de tarifa 1 por pieza, redondeada por
pieza, con el recargo por superficie de `ArticulosIncrPrecio`. Se compara con el precio
que guardó Productor. Los PDF no traen precios de venta por artículo y 29 de los 36
salen con coste total 0; el Excel es la fuente útil.

## Resultado

| Comprobación | Resultado |
|---|---|
| Tarifa de Supabase frente al catálogo de noviembre | 83.367 de 83.367 iguales |
| Costes de proveedor del Excel frente al catálogo | 736 de 736 iguales |
| Elementos vendidos desde el 27/01 iguales a la tarifa | 2.255 (con el precio nuevo de `COM009`) |
| Combinaciones artículo + acabado presentes en ventas que cuadran | 569 |
| Líneas sueltas valoradas por el motor (banco del 13/11, desde el 27/01) | 593 de 627 iguales |

Actualización del mismo día: tras corregir varias reglas de cálculo son 619
([desviaciones](DESVIACIONES-PRODUCTOR-2026-12-24.md)).

Antes del 27/01 la tarifa era otra (cambió el 26/01) y no sirve de referencia. El resto de
diferencias son sobre todo márgenes de cabecera (±5, 10, 15, 20 %), cargos `VARIOS`
tecleados y piezas curvas o inclinadas con precio manual. No aparece otro artículo cuyo
precio esté desplazado de forma repetida; los que no se han vendido no se han comprobado.

## `COM009`, acabado `L`: 78,91 → 92,48 €/m²

- Hasta el 16/12 las ventas cuadran con 78,91; desde el 17/12, con 92,48.
- El coste no ha cambiado (68,50 con 25 % de descuento). 92,48 = 68,50 × 0,75 × 1,80:
  sube el margen, de 1,536 a 1,80.
- Doce ventanas vendidas desde el 17/12, valoradas con el motor: con 78,91 no coincide
  ninguna; con 92,48 coinciden 10 (margen de ±0,01 €). Las otras dos: una lleva una mosquitera que no
  se incluyó en la entrada y la otra es la diferencia de vidrio ya conocida del `260665` (0,85 €).
- Efecto: unos 25 € más por ventana en la mediana (mínimo 20,35 €).
- **Hipótesis, sin aplicar:** que el margen 1,80 valga para los demás acabados
  (`B` y `P` 103,14; `V` 110,97; `K` 168,34; `VS` 175,09). No hay ventas posteriores
  al 17/12 que lo prueben. `COM017` en `L` sigue con su precio anterior ese mismo día.

## Avisos de Productor que dejan piezas sin cobrar

- `134` «VIDRIO NO CABE EN HOJA»: 9 elementos (`260286`, `260377`, `260521`, `260579`,
  `260631`). La hoja no se cobra. Aluminior la cobraba (160,20 € más en `260521` y 199,24 €
  en `260579`, antes de su descuento). Sergio decidió el 24/12 hacerlo como Productor: ya no se
  cobra y la línea lo avisa ([desviaciones](DESVIACIONES-PRODUCTOR-2026-12-24.md)).
- `133` «NO HAY JUNQUILLO PARA ESE VIDRIO»: 11 elementos.
- `135` «HAY PERFILES SIN PRECIO»: 37 elementos; el más repetido es `PSESQCOM` en `VS`.

## Cargos tecleados

En mosquiteras el cargo es una cifra redonda del operador: `PSM001` 50 € (64 de 184),
40 € (39) y 60 € (18); `PSM002` 30 € (9 de 21). Sirve para proponer un valor inicial, no
como regla.

## Pendiente

1. Hecho el 25/12: 92,48 aplicado en Supabase con autorización de Sergio (marcado `de_usuario`).
   Marcha atrás: devolverlo a 78,91.
2. Exportación hecha el 25/12: confirma el margen 1,80 en todos los acabados de `COM009` y descubre
   `PSM001/002/003`. Son 74 precios, **cargados en producción el 25/12**
   ([lista](CONTRASTE-PRODUCTOR-6-PRESUPUESTOS-2026-12-25.md#tarifa-74-precios-atrasados-en-producción)).
3. La base local vive en memoria y se vacía al parar Docker: tras recargarla hay que
   volver a poner el precio nuevo.

Scripts y salidas privadas: `output/precios-20261224/`.
