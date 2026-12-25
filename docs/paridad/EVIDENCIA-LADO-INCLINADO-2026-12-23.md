# Lado superior inclinado en `Diseño específico`

23/12/2026 · Vigente. Copia de la 0016 del 23/12, en solo lectura; ensayo local, sin publicar. Tarea T1 del [relevo](../RELEVO-CODEX-2026-12-23.md).

## Resultado

Las dos `03V` del presupuesto 260663 (260008 en local) salen por cálculo, sin PVP manual, puestas y guardadas desde el diseñador:

| Ventana | Lado | Materiales | Mano de obra | Aluminior | Productor |
|---|---|---:|---:|---:|---:|
| 2500 × 1750 | baja 1600 mm a la derecha | 427,00 € | 120,00 € | 547,00 € | 547,00 € |
| 2300 × 2420 | baja 1450 mm a la izquierda | 517,90 € | 120,00 € | 637,90 € | 637,90 € |

Presupuesto completo: subtotal 1.828,23 €, descuento 274,23 €, base 1.554,00 €, total 1.880,34 €, como Productor.

Contraste árbol/plantilla: 581 pares idénticos de 1.017 (antes, 567). Los 14 nuevos son los 14 diseños inclinados dentro del alcance. Las 11 diferencias que quedan ya estaban y ninguna es de un marco inclinado.

## Regla

`EstructurasDiseño`, nodo raíz con `TipoCurva = 8`. `Hd`/`Ld`: caída y recorrido hacia la derecha; `Hi`/`Li`: hacia la izquierda. Con ancho `A` y caída `D` en todo el ancho:

- Tapa (`MD`): hipotenusa de `A` y `D`. El montante del lado bajo mide el alto menos `D`; el travesaño inferior no cambia.
- Cada travesaño vertical pierde la caída que le toca según su posición.
- Cada cristal se pide rectangular, por su lado más alto; su propia caída solo se usa para los junquillos.
- Junquillos: cuatro piezas distintas en lugar de dos parejas. Las juntas no cambian.
- El artículo `157` del diseño se cobra como `104`: uno por el marco y uno por cada cristal, a 27,75 / 27,00 / 26,25 € en tarifas 1, 2 y 3 para la serie `GMA350`. En `ELEGANTPVC` el `157` queda a 0 €.
- La tapa cuenta como perfil horizontal al asociar escuadras.

La implementación está en `packages/core/src/despiece/diseno-propio/inclinado.ts`; las medidas guardadas por Productor, en su prueba.

## Alcance y límites

- **Admitido:** fijo de ventana con un solo lado inclinado en todo el ancho y huecos a partes iguales: 1, 2, 3 o 5 si baja a la derecha; 1, 2 o 3 si baja a la izquierda.
- **Menos respaldado:** el reparto de la caída con tres huecos hacia la izquierda se apoya en el caso de dos huecos y en un solo documento, la ventana de 637,90 €.
- **Fuera, con aviso y sin poder aceptar:** cuatro huecos, inclinación en parte del ancho, dos lados inclinados, hojas, barrotillo, puerta, curvas y marcos no cortados a inglete. Una medida que deja sin sitio la caída bloquea el precio: nunca se cobra la ventana recta en su lugar.
- **Precio en código:** el ETL no importa las tablas `Curvas*`, así que el precio del `104` está en `packages/core/src/precios/forma-inclinada.ts`. Si Productor cambia esa tarifa, hay que cambiarla ahí. Tarifas distintas de 1–3: sin valorar.
- **Coste:** el `104` no tiene coste importado; estas líneas muestran «sin valorar» en el coste de materiales. La venta no se ve afectada.
- **No comprobado en Productor:** no se ha montado un diseño inclinado nuevo en la 0017; la regla sale de diseños ya guardados.
- **Diferencias que quedan** al valorar otros documentos inclinados: 494519, 375,00 € frente a 374,97 €; 390563, 656,87 € frente a 656,13 €; 437849, 466,60 € frente a 465,55 €. Los dos últimos llevan otro metraje de vidrio y PVP manual en Productor.

## Medio céntimo

Cuando el importe cae justo en medio céntimo, Productor parte del metraje en precisión simple y puede bajar: 1,90 × 2,55 = 4,84 €, no 4,85 €. En las filas con precio en precisión doble explica 848 de 850 empates; la regla actual, «siempre sube», acierta unos 1.078 de los 1.193 empates totales. Aquí se aplica **solo a los junquillos inclinados**. Extenderlo cambiaría céntimos en todos los presupuestos y necesita su propio contraste.

**Actualización 24/12/2026:** contrastado y extendido (1.278 de 1.281 empates): [desviaciones](DESVIACIONES-PRODUCTOR-2026-12-24.md).
