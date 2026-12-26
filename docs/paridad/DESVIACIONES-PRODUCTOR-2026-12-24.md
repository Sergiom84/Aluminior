# Desviaciones de precio frente a Productor — 24/12/2026

Encargo de Sergio: buscar la causa de cada diferencia y que Aluminior genere los mismos
presupuestos. Fuente: copia de la 0016 del 13/11/2026, valorada con los servicios reales de
la web en la base local. Solo cuentan los presupuestos desde el 27/01/2026 (el 26/01 cambió
la tarifa). **Local, sin commit ni publicar.** Los importes privados no se versionan.

## Resultado

| Grupo | Antes | Ahora |
|---|---|---|
| Ventanas sueltas iguales al céntimo (660 comparables) | 593 | 619 |
| Ventanas sueltas distintas | 44 | 18 |
| Ventanas sueltas sin valorar | 23 | 23 |
| Ventanas con diseño propio, no medidas antes (147) | — | 127 iguales, 12 distintas, 8 sin valorar |
| Mosquiteras, `COM017` y persianas motorizadas sueltas (240) | 11 sin precio | todas iguales (sin contar el cargo tecleado) |
| Conjuntos con las medidas de Productor (196 comparables) | 139 iguales | 154 iguales, 14 distintos, 28 sin valorar |
| Conjuntos dibujados desde el hueco (168 con precio) | 119 iguales | 142 iguales, 10 a 1 € o menos |

Otros 13 conjuntos llevan piezas que el banco no puede reproducir. En tres de los 14
distintos el banco no transmite una persiana, un tapajuntas o un elemento invisible; el resto cuadra.
`PSM004` (15) lleva precio por tabla o manual y no se compara.

## Reglas demostradas y aplicadas

| Regla | Evidencia | Código |
|---|---|---|
| **Medio céntimo:** el metraje se guarda en precisión simple y el empate puede bajar | 1.278 de 1.281 empates | `core/despiece/linea-catalogo/metraje-simple.ts` |
| **Comisión:** se divide entre 99,99, no entre 100 | 143 de 149 líneas exactas (antes 63); explica los 7 céntimos de `nDoc 887` | `core/precios/comision.ts` |
| **Comisión en mosquiteras y persianas sueltas:** la llevan, también sobre su cargo | 19 de 19 líneas sin precio manual | `web/_lib/articulos/elemento-suelto.ts` |
| **Persianas motorizadas sueltas** `COM005` y `COM009`: m² más 15 min de `MOCOMP` (7,50 €) | 11 de 11 | mismo archivo |
| **Vidrio:** el lado pasa a milímetros enteros (el medio baja) antes del múltiplo de 6 cm | 42 de 42 vidrios con un lado a 1 mm o menos del salto | `core/precios/importe-fila.ts` |
| **Unión interior:** las piezas forman un módulo, reparten por igual y comparten persiana | anchos de la fila superior 517 → 554 de 567 | `core/estructuras/tipo-union.ts` |
| **Vidrio que no cabe en la hoja:** en una corredera, con un vidrio más grueso que el máximo de la serie (`CorrGrosorVidDA`), no se cobran los perfiles de hoja que dependen del grosor; marco, vidrio, herrajes, juntas y mano de obra sí | aviso `134` en las 8 correderas que lo superan y en ninguna de las otras 2.270 líneas con vidrio (1.343 también lo superan, pero no son correderas) | `core/despiece/linea-catalogo/vidrio-no-cabe.ts` |
| **Herraje del travesaño de hoja** (`GM4870`): un grupo con variante (`18.2`) alcanza la pieza que la serie resuelve por el grosor del vidrio | 190 de 190 elementos con `GM8794M`; 1160, 1198 y 1376 a 0,00 € | `core/despiece/linea-catalogo/diseno.ts` |
| **Tramo de herraje:** la medida se compara en milímetros enteros | 1319 a 0,00 €: hoja de 795,5 entre los tramos 795 y 796. Caso único; ningún otro precio cambia | `core/despiece/asociaciones/evaluar.ts` |
| **Unión vertical:** mide como mucho la columna más corta de las dos piezas que une, cada una con lo que cuelga de ella | 372 de 396 uniones, 62 de 70 con columnas distintas; 871 y 1116 a 0,00 €, 1184 de +9,29 a −1,01 | `core/estructuras/medidas-uniones.ts`, `columna-piezas.ts` |

- **Límite del tramo de herraje:** solo está demostrado que medio milímetro sube al tramo siguiente.
  Con decimales menores, redondear hacia abajo es hipótesis; la copia no tiene ningún caso.
- El tipo de unión lo elige el operador y no se puede deducir: `Tipo de unión` en el panel de
  la unión. Desde el 26/12/2026 una unión nueva nace `Interior`, como en Productor; las líneas
  guardadas sin tipo siguen siendo `Exterior` y no cambian.
- Con una mosquitera o persiana suelta ya valorada, la comisión sumada no se puede cambiar,
  igual que con las ventanas.
- **Decisión de Sergio (24/12/2026):** cuando el vidrio no cabe, la hoja no se cobra, como
  Productor, y la línea lo avisa. Quedan iguales los tres conjuntos de `nDoc 1080` (sobraban 169,08,
  208,32 y 335,52 €) y las ventanas de 1325 y 1387 (160,20 y 199,24 €). 1177 lleva precio
  manual y no se compara; `260631` es posterior a la copia y no se ha comprobado.
- El precio manual no lleva comisión. Las líneas ya guardadas conservan su importe.

## Lo que sigue distinto

**Precio puesto por el operador, no es fallo.** `260546` (seis ventanas sueltas y cinco de
diseño propio al mismo porcentaje).

**Defecto de Productor que no se copia.** 931, 932, 948 y 1251 (+57,66, +27,38, +8,49 y
+2,74 €): resta dos veces el tubo horizontal y las piezas salen 20–40 mm cortas.

**Límites del banco, no del motor.** 1029 y 1124 (−202,98 €): dos mosquiteras que no se
transmiten; 830, 854 y 1315: persiana, tapajuntas o elemento invisible. 828, 1006 y 1049
llevan precios anteriores al cambio de tarifa.

**Dato guardado de otra línea, no se copia.** 969, `caso-02925` (−17,28 €): sus dos `GMU040`
conservan 2.500 mm, la medida de la línea anterior, con ventanas de 1.550.

**Sin regla, todas de menos de 3 € salvo 913:**

- 1184 (−1,01 €): Productor corta el tubo horizontal y el fijo inferior a 1.700 y Aluminior a 1.684,5; además resta 30 mm a la unión vertical.
- Vidrio, 0,01–0,02 m²: 1000 y 1291 (−1,70 €), 1104, 1119, 885, 847, 881 y `260665`; 931 (+2,88 €).
  913: 2,99 frente a 3,00 m², que además salta de tramo de precio (+89,66 €).
- Metraje de `COM009` en empate: 822 y 991 (+0,79 €).
- `GM4735` en `GMA60RL`: 4 unidades menos (−1,12 €) en 906, 932, 1085, 1176, 1279 y 1288. Productor pone filas de 2, 2 y 4; Aluminior, solo la de 4.
- `GM231` en la `1P` de `GMA350`: dos cortes 40 mm más largos (+0,30 €) en 984, 993, 997 y 1007.
- Junquillo de un fijo con lado curvo o inclinado: 917 y 939 (−0,41 y −0,32 €).
- Unión fina vertical sobre un tubo horizontal: Productor descuenta los 40 mm del tubo en 969, 948 y 1095, pero no siempre.
- Tapajuntas `GMT004` y `GMT010` vendidos sueltos: Productor no redondea su metraje (2,265 × 4,41 = 9,99 €). Doce filas; sin aplicar.

**Sin precio:** 23 ventanas sueltas y 28 conjuntos.

| Causa | Ventanas | Conjuntos | Qué hace falta |
|---|---|---|---|
| Despunte de cabecera | 9 | 11 | Aplicar el reparto demostrado abajo; no necesita Productor |
| Accesorio que el banco no transmite (tubos 112 y otros) | 3 | 11 | Clasificar cada uno; los tubos están en [causas cerradas](CAUSAS-CERRADAS.md) |
| Familia adicional que el banco no transmite | 4 | — | Ampliar el banco |
| Acabado, horas o serie de unión por elemento | — | 6 | Ampliar el banco; 1083 ya sale igual en la aplicación |
| `GM487`/`GM492` en `C2FI` | 3 | — | Causa cerrada: no reabrir sin evidencia nueva |
| Sueltos: 870, 1111, 1149 y 1303 | 4 | — | Mirar uno a uno |

## Instrucciones para corregir lo que queda

En este orden. Cada corrección va sola: copia de resultados antes, prueba nueva que falle sin el
cambio, medición completa después, y ningún importe que ya cuadraba puede empeorar.

1. **Reparto del despunte de cabecera.** Demostrado el 24/12 con las líneas guardadas en la copia, sin
   aplicar. El cargo se multiplica por 1,0001 (margen de `GID`), se divide entre
   `1 − descuento del documento / 100` y se reparte según el `Subtotal` de cada línea, también las de
   precio manual y las de `VARIOS`. La comisión va sobre el `Subtotal`, no sobre el cargo; se redondea el
   precio unitario al final. 34 líneas de 19 documentos: 30 exactas y 4 a un céntimo (una comparada por su total, con precio
   por metro). Fuera, 909: guarda el cargo sin aplicar. No explica cómo se calcula el importe del cargo.
2. **Banco.** Transmitir mosquitera, acabado, horas y serie de unión por elemento, y las familias
   adicionales. No cambia ningún precio de la aplicación: descubre si esos casos ya cuadran.
3. **Diferencias pequeñas.** `GM4735` y `GM231` primero: son piezas concretas. El vidrio, después
   y solo con una regla que explique todos sus casos.

**En el equipo con Productor:** [hoja de pruebas](../../Manual/PRUEBAS-PRODUCTOR-2026-12-24.html), entregada
a Sergio el 24/12 y pendiente de resultado: copia actual de la 0016, tramo de herraje con 795,3 mm,
icono de unión interior y exterior, y si el descuento del tubo que cruza una unión depende del orden de
montaje (hipótesis). No repetir los ensayos de despunte A–F ni G1–G5.

**Límites:** en local; sin commit, publicación ni cambios en producción si Sergio no lo pide. No
ajustar tarifas para cuadrar un caso. No tocar `260546` (precio del operador) ni copiar los
defectos de Productor. Para medir, `COM009` en `L` se pone a 78,91 solo en la base local y se
devuelve a 92,48: `output/precios-20261224/com009.mjs`, `todo.sh`, `cmp.py`, y `excl.ts` con
`excl.py` para los diseños propios (`ciclo.sh` lo hace todo y restaura el precio).

Comprobado: pruebas de core, web, datos, ETL y scripts, tipos y arquitectura en verde. En
`web-local-real`: `COM009` suelta de 1.600 × 1.200 con 100 € de cargo y 10 % da 313,57 €; el
selector conserva `Interior` y no desborda a 375 px. No se ha guardado un conjunto con unión
interior desde el navegador. El 260673 mantiene 2.505,00 €.
Con `V420AGS4` (28 mm), una `PC2` de `GMPC65` y una `C2` de `GMC400` muestran en su línea
«El vidrio de 28 mm no cabe en la hoja de esta serie: el precio no incluye los perfiles de la hoja.».

Scripts y salidas privadas: `output/precios-20261224/`.

## Añadido el 25/12/2026: tapajuntas del conjunto

- **Desviación deliberada.** En un conjunto en L, Productor corta 20 mm cortos los dos tramos del
  escalón (260653: 575,5 y 970 mm, la separación de su dibujo). Aluminior corta 595 y 990 mm
  (+0,09 €).
- **Sin explicar.** 823: `GMT001` en una L de 1301 × 2100, cuatro tramos de 2.160 y uno de 1.060
  (35,21 €). La regla del contorno daría unos 25 €. No se ha imitado.
