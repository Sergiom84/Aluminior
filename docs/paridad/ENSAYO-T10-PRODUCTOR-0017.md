# Ensayo T10 en Productor: artículos sueltos y cargos (empresa 0017)

**Ejecutado el 26/12/2026: 20 de 20 casos. No repetir.** Lo hizo la sesión de Claude con Computer Use por
encargo de Sergio. Los resultados están en §7 y el cotejo con Aluminior, hecho el mismo día, en §8.

**Objetivo:** conocer cómo calcula Productor lo que Aluminior deja sin valorar: artículos sueltos
por metro o m², y cargos por m², con mínimo o con múltiplo, también en ventanas.

## 0. Catálogo de la 0017: repuesto el 26/12/2026

Comprobado el 26/12/2026 sobre copias en solo lectura:

| Base | Artículos | Los 8 códigos del ensayo |
|---|---|---|
| `EMP0017\aluminio.mdb` anterior (50 MB, igual tamaño que la plantilla `aluMode.mdb`) | 6.893 | solo `BI` y `COM005`, con otros múltiplos o mínimos |
| `EMP0016\Anterior.mdb` (14/12) | 17.548 | los 8 |
| `export_datos/contraste-2026-11/fuentes/EMP0017/copia-aluminio-20261113.mdb` | 17.547 | los 8, con PVP y coste iguales a los de `Anterior.mdb` |

La copia de seguridad `_conpiaSeg\CopiaSeg_ALU_0017_261226_1117.zip` ya contiene la base sin catálogo: no sirve.

Con Productor cerrado se guardó la base anterior en `Documents\Copias Productor\0017-sin-catalogo-20261226\`
y se puso la copia del 13/11 en `EMP0017\aluminio.mdb`, con SHA-256 verificado en ambas. La cabecera
vacía `PR260001` ya no está: crear el presupuesto de A de nuevo. Comprobado en pantalla: `PAN16` sale.

Señal de que está bien: al buscar `PAN16` sale `PANEL SANDWICH 16mm`, `M2`, y la forma de pago es
`01`. Si la forma de pago es `001` o el número empieza por `PR`, sigue la base sin catálogo: parar.

## 1. Límites

- **Solo la empresa 0017 `PRUEBAS ALUMINIOR`.** Antes de cada alta, comprobar la empresa en la barra
  superior. Si no se lee `0017`, parar.
- **La 0016 estaba abierta en este equipo el 26/12 a las 8:33**, con dos procesos `aluminioApp`. No
  usar, cerrar ni finalizar esas ventanas: pedir a Sergio que cierre Productor y abra la 0017. Él
  elige la empresa y teclea la contraseña.
- No tocar tarifas, fichas de artículo, Configuración ni Utilidades. No abrir presupuestos
  existentes. No emitir, facturar ni pasar a pedido o albarán.
- Si falta un precio, sale un aviso desconocido o un caso no se puede montar: captura, anotarlo y
  pasar al siguiente. No inventar un precio ni cambiar el caso.
- Si se repite el aviso de `TODGUB8.DLL`, parar. No instalar ni registrar nada.
- Sin cambios de código, commit, push, Supabase ni Render.

## 2. Manejo

- Pedir acceso a `aluminioApp.exe`. Una acción por captura; la aplicación tarda de 5 a 30 s en repintar.
- Escribir en trozos de 6 caracteres como máximo: los textos largos pasan por el portapapeles.
- `Ctrl+A` abre Artículos, no selecciona texto. Para borrar un campo: clic, `End` y `BackSpace`.
- La cabecera no se graba sin `Forma de Pago` (usar `01`). Las líneas se graban al momento.
- Línea nueva: botón `+` verde de Operaciones sobre la Línea, no doble clic en la rejilla. Puede
  quedar un diálogo de alta duplicado detrás: cerrarlo.
- **Buscar un artículo** (comprobado en la 0016 el 26/12): en `Edición de Línea` marcar **`Artículos`**,
  porque sale marcado `Estructuras`; pulsar la lupa; clic en `Código`, escribir y pulsar **Tab**. Sin
  Tab la lista no se filtra. Seleccionar la fila y `Aceptar`.
- **`V420AGS4` no sale** mientras esté marcado `Excluir Doble Acristalamiento`: desmarcarlo.
- Productor no informa del foco por accesibilidad. El campo activo se ve en la captura **con fondo
  amarillo**: comprobarlo antes de escribir y verificar el texto después.
- Perfiles, vidrio y acabado: elegir con la lupa; el código tecleado puede borrarse.
- **`COM005` se mete como `Estructuras`**: como `Artículos` no tiene pestaña `Cargos Adic.`.
- En la pestaña `Cargos Adic.`: código + Tab, acabado, **`*` en `Ton`**, cantidad y medidas; el largo de un
  perfil va en `Alto`. Sin tonalidad no deja grabar.
- Si sale «Existen Cargos Adicionales sin información completada» en una línea sin cargos: descartarla,
  grabar la cabecera, y cerrar y reabrir la ventana de Presupuestos.
- Más detalle: [guía del diseñador](GUIA-DISENADOR-PRODUCTOR.md) y
  [CONTINUAR-EN-WINDOWS](../CONTINUAR-EN-WINDOWS.md) §0.

## 3. Presupuestos

Tres presupuestos nuevos, tarifa 1, sin cliente real, comisión 0, descuento 0 y sin despunte.
Una línea por caso, en este orden. No teclear nunca el precio, salvo en C4. Medidas en mm.

### A. Obra `T10 SUELTOS` — artículos sueltos

| Caso | Artículo | Acabado | Cdad. | Medidas | Qué distingue |
|---|---|---|---|---|---|
| A1 | `PAN16` | `L` | 1 | 800 × 2000 | m² normal |
| A2 | `PAN16` | `L` | 1 | 500 × 600 | mínimo |
| A3 | `PAN16` | `L` | 3 | 500 × 600 | mínimo por pieza o por línea |
| A4 | `V420AGS4` | `UNI` | 1 | 1010 × 1510 | múltiplo |
| A5 | `V420AGS4` | `UNI` | 1 | 300 × 400 | mínimo con múltiplo |
| A6 | `GM40X40` | `L` | 1 | largo 1550 | metro normal |
| A7 | `GM40X40` | `L` | 3 | largo 1333 | redondeo por pieza o por línea |
| A8 | `BI` | `UNI` | 1 | largo 1230 | múltiplo en metros |

### B. Obra `T10 CARGOS PERSIANA` — un cargo por línea

Base de todas: `COM005`, `UNI`, 1 ud., 1760 de ancho × 1825 de alto.

| Caso | Cargo | Acabado | Cdad. | Medidas | Qué distingue |
|---|---|---|---|---|---|
| B1 | ninguno | — | — | — | control |
| B2 | `PAN16` | `L` | 1 | 800 × 2000 | cargo por m² |
| B3 | `PAN16` | `L` | 1 | 500 × 600 | mínimo en un cargo |
| B4 | `PAN16` | `L` | 2 | 500 × 600 | mínimo por pieza o por cargo |
| B5 | `V420AGS4` | `UNI` | 1 | 1010 × 1510 | múltiplo en un cargo |
| B6 | `BI` | `UNI` | 1 | largo 1230 | múltiplo en metros |
| B7 | `GM653` | `L` | 2 | sin medidas | cargo por metros sin largo |

### C. Obra `T10 CARGOS VENTANA` — pestaña `Cargos Adic.` de un cerramiento

Base de todas: `C2` de 1200 × 1200, serie `GMC400`, vidrio `VCG4`, acabado `L`, sin compacto ni
accesorios. No cambiar ninguna opción que venga marcada.

| Caso | Cdad. de la línea | Cargo | Acabado | Cdad. | Medidas |
|---|---|---|---|---|---|
| C1 | 1 | ninguno (control) | — | — | — |
| C2 | 1 | `GM653` | `L` | 2 | largo 1550 |
| C3 | 1 | `PAN16` | `L` | 1 | 800 × 2000 |
| C4 | 1 | `VARIOS`, precio tecleado 50,00 | `UNI` | 1 | — |
| C5 | 2 | `GM653` | `L` | 2 | largo 1550 |

Si A y B están completos pero la ventana da problemas, entregar A y B y decir dónde se paró.

## 4. Qué anotar en cada caso

- Captura de la línea y, si hay cargo, de su pestaña, **antes de aceptar** y con los importes visibles.
- Medidas tal como quedan escritas y en qué casilla va el largo de un perfil.
- Metraje, precio, total del cargo, `Total Cargos`, precio por unidad y total de la línea.
- Cualquier aviso, con su texto literal, y toda casilla que Productor marque solo.
- Al terminar cada presupuesto: grabar, cerrar, reabrir ese mismo y comprobar que los importes no cambian.

Anotar lo que se ve, sin corregirlo ni calcular cuánto «debería» dar.

## 5. Extracción

Al acabar, cerrar la 0017 y copiar `C:\Productor\Aluminio\EMP0017\aluminio.mdb` a
`output/ensayo-t10-0017/` (ignorado por Git). Comprobar antes que no hay `aluminio.ldb` en esa carpeta. Leer solo la copia, con
`scripts/volcar-tabla-mdb.ps1` y el PowerShell de 32 bits
(`C:\Windows\SysWOW64\WindowsPowerShell\v1.0\powershell.exe`):

```sql
SELECT Id, Numero, Obra, Tarifa, ComisionPorc, DespuntePorc, Subtotal, ImporteTotal
FROM VPresupuestos WHERE Obra LIKE 'T10 %'
```

Con cada `Id` de esos tres presupuestos (`nDoc` es el `Id`, no el número):

```sql
SELECT * FROM VPresupuestosLin WHERE nDoc = <Id>
SELECT * FROM VCargosAd WHERE TipoDoc = 'VPRES' AND nDoc = <Id>
```

## 6. Entrega

En `output/ensayo-t10-0017/`: capturas (`A1.png`, `B2.png`…), los TSV y `resultado.md`, con:

1. Número e `Id` de los tres presupuestos.
2. Una fila por caso: lo tecleado, metraje, precio, total del cargo, precio por unidad y total, en
   pantalla y en la base. Si no coinciden, decirlo.
3. Casos no hechos y por qué.
4. Avisos y dudas.

No proponer reglas ni tocar Aluminior. No borrar los tres presupuestos.

## 7. Resultado (26/12/2026)

Presupuestos 260509, 260510 y 260511 de la 0017 (`Id` 1317, 1318 y 1319), con despunte y comisión 0.
Detalle, capturas y TSV en `output/ensayo-t10-0017/`, solo en este equipo.

| Suelto | Metraje | Precio | Total |
|---|---|---|---|
| A1 | 1,6 | 63,00 | 100,80 |
| A2 | 0,5 | 63,00 | 31,50 |
| A3 | 1,5 | 63,00 | 94,50 |
| A4 | 1,59 | 85,37 | 135,74 |
| A5 | 0,7 | 85,37 | 59,76 |
| A6 | 1,55 | 6,03 | 9,35 |
| A7 | 3,99 | 6,03 | 24,06 |
| A8 | 1,25 | 12,98 | 16,23 |

| Con cargo | Metraje del cargo | Precio | Total Cargos | Precio ud. | Total línea |
|---|---|---|---|---|---|
| B1 | — | — | 0,00 | 270,27 | 270,27 |
| B2 | 1,6 | 63,00 | 100,80 | 371,07 | 371,07 |
| B3 | 0,5 | 63,00 | 31,50 | 301,77 | 301,77 |
| B4 | 1 | 63,00 | 63,00 | 333,27 | 333,27 |
| B5 | 1,59 | 85,37 | 135,74 | 406,01 | 406,01 |
| B6 | 1,25 | 12,98 | 16,23 | 286,49 | 286,49 |
| B7 | 0 | 11,17 | 0,00 | 270,27 | 270,27 |
| C1 | — | — | 0,00 | 209,93 | 209,93 |
| C2 | 3,1 | 11,17 | 34,63 | 244,56 | 244,56 |
| C3 | 1,6 | 63,00 | 100,80 | 310,73 | 310,73 |
| C4 | 1 | 50,00 | 50,00 | 259,93 | 259,93 |
| C5 (2 ud.) | 3,1 | 11,17 | 34,63 | 244,56 | 489,12 |

Pantalla y base coinciden salvo en B6: el cargo guarda 16,23 y su copia dentro de la línea 16,22, así que
la línea vale 286,49 y no 286,50. B7 se graba a cero sin ningún aviso.

## 8. Cotejo con Aluminior (26/12/2026)

**Después del cotejo, el mismo día:** hechos en local los puntos 1 y 2 de la propuesta. A1 a A8 y B1 a B5 dan
los importes de §7; B6, 286,50; B7, sin valorar. C2 a C5, hechos después, dan también los de §7,
en la interfaz y al reabrir (presupuesto local 260005). La tabla es la de antes del cambio.

Rama `t10-cargos-adicionales`, `a6d88c6`, base local `aluminior_real_test` en solo lectura; sin cambios de
código. Precio, unidad, mínimo y múltiplos de los artículos: iguales a los del ensayo. Script:
`output/comparar-t10.ts` (solo en este equipo). No se ha recorrido la interfaz.

| Casos | Aluminior hoy | Con `importeFila` (regla ya usada en ventanas) |
|---|---|---|
| B1, C1 | iguales: 270,27 y 209,93 | — |
| A1–A8 | sin valorar | los 8 importes iguales |
| B2–B5 | sin valorar | los 4 cargos iguales |
| B6 | sin valorar | cargo igual, 16,23; la línea daría 286,50 y Productor da 286,49 |
| B7 | sin valorar: falta el largo | sin importe; Productor graba 0,00 sin avisar |
| C2–C5 | la ventana da 209,93, pero no admite cargos | los 4 cargos iguales; C5 multiplica por las 2 ud. |

Ningún caso da en Aluminior un importe distinto: o coincide o queda sin valorar. En B6, 12,98 en precisión
simple (12,9799995) × 1,25 da 16,22: explica el céntimo, pero es un solo caso. Pendiente de probar:
cantidades mayores de 1 donde redondear por pieza y por línea den céntimos distintos.

**Propuesta:** 1) sueltos por metro y m², hecho; 2) cargos por m², con mínimo o múltiplo, hecho;
3) `Cargos Adic.` en ventanas y conjuntos, hecho; 4) céntimo de B6, anotado y sin imitar. En B7, mantener «sin valorar».

## 9. Segundo ensayo: cargos en conjuntos (T11, punto 1) — EJECUTADO el 26/12/2026; no repetir

Lo hizo la sesión de Claude con Computer Use. Presupuesto **260512** (`Id` 1320) de la 0017, obra `T11 CONJUNTO`,
tarifa 1, forma de pago `01`, sin cliente, comisión, descuento y despunte a 0; una línea por caso, D0 a D5.
Base: dos `C2` de 1.200 × 1.200, unión `U` en `Interior`, serie `GMC400`, vidrio `VCG4`, acabado `L`. Elemento 0 con
`GM653`, `L`, 2 ud., alto 1.550; elemento 1 con `PAN16`, `L`, 1 ud., 800 × 2.000. Capturas, TSV y `resultado.md` en
`output/ensayo-t11-0017/`, solo en este equipo.

| Caso | Qué se hizo | Aluminior | Productor | Resultado |
|---|---|---|---|---|
| D0 | Sin cargos | 419,86 € | 419,86 (2 × 209,93; piezas 1.199,5 × 1.200) | igual |
| D1 | Los dos cargos | 555,29 € | 555,29 (244,56 + 310,73) | igual |
| D2 | `Actualizar a todos` desde el elemento 0 | No copia los cargos | 555,29: no los copia | confirmado |
| D3 | Cambiar el elemento 1 a `C3` | Conserva `PAN16` | 505,32 (244,56 + 260,76): `PAN16` se pierde | sin equivalente |
| D4 | Elemento 1 invisible | Suma su cargo | 345,36 (244,56 + 100,80) | confirmado |
| D5 | PVP manual 500,00 | Final; conserva y no suma | 500,00; conserva y no suma | confirmado |
| D6 | Descripción, impreso y material | El cargo no sale | No en descripción ni impreso; sí en el despiece | corregido en parte |

Pantalla y base coinciden, y no cambian al reabrir: subtotal 2.881,12; total 3.486,16. Cada cargo cuelga de su
elemento (`VCargosAd.nLinEstr`) y `Total Cargos` es por elemento; no se ha visto un total del conjunto.

**Decisiones propias de la segunda parte**

1. `Actualizar a todos` no copia los cargos: **confirmada**. Copiar la línea del presupuesto sí los copia.
2. Sustituir la estructura los conserva: **sin contraste posible**. Productor no permite sustituirla en un conjunto
   (código bloqueado en la ficha del elemento, el arrastre solo ofrece anclajes libres, clic derecho sin menú). La
   única vía es eliminar el elemento («¿ Desea eliminar el Elemento seleccionado ?», sin mencionar cargos) y arrastrar
   otro: el cargo y la unión se pierden. Sigue siendo decisión propia.
3. Un hueco con cargos los suma: **confirmada**. Al aceptar sale «La Serie seleccionada no es de Tipo 'Abatible'.
   ¿Está seguro?».
4. El PVP manual es final, conserva los cargos y no los suma: **confirmada**. Se pone en `Det.Grupo` → `Utilidades` →
   `Precio Manual` → `Grabar`, con el aviso «Atención: La modificación manual del importe total de una estructura o
   grupo supondrán diferencias en los importes reflejados en el cálculo de costes.».
5. Los cargos no entran en la descripción ni en producción: **confirmada** para descripción e impreso `Con Dibujos`;
   **corregida** para el despiece. Productor graba cada cargo como una línea más del despiece del elemento
   (`VPresupuestosLin.OrigenCargoAdicionalSN`), visible en `Det. Estructura`. Aluminior no lo hacía; corregido después (abajo).

**Además:** Productor propone la unión `Interior` (segundo icono); Aluminior la creaba en `Exterior`; corregido después (abajo).

**Sin hacer:** el pedido de material. Desde el presupuesto genera pedidos a proveedor
([evidencia del vídeo](EVIDENCIA-VIDEO-PRESUPUESTO.md)), y no se grabó ninguno. Que incluya los cargos es una
suposición por el despiece, sin comprobar.

**Desviaciones del manejo:** la base se copió con Productor abierto, porque lo había abierto Sergio; D0 se grabó
primero con la unión en `Exterior` por error y se corrigió antes de seguir (mismo precio).

### Corrección en Aluminior (26/12/2026) — en local, con commit y sin publicar

**Cargos en el despiece, ventanas y conjuntos.** Al guardar, cada cargo es una fila de `lineas_despiece` de su
elemento, detrás de sus piezas: artículo, acabado, cantidad, medidas, función `CARGO` y sin coste (Productor graba 0;
Aluminior lo deja vacío para no dar un cero por coste). El despiece enseña su importe, que no se vuelve a sumar. No
salen en la descripción ni en el impreso. Sin migración. Las hojas de producción los incluyen, porque Productor marca
`HojaCorteSN` y `HojaDespieceSN`; no se ha visto un impreso suyo. Los metros van a corte y materiales; m² y unidades,
a materiales. Un cargo sin artículo, unidad o medida, o más largo que la barra, avisa y no bloquea.

**Sueltos, comprobado y sin cambiar.** En la exportación del §7 (`output/ensayo-t10-0017/lineas-1318.tsv`) Productor
también graba el cargo de una persiana o mosquitera como línea de su despiece (B2 a B7). La «copia» de B6 es esa
fila: el total, 286,49 = 262,77 + 7,50 + 16,22, no la suma dos veces. Aluminior no guarda ningún despiece de un
artículo suelto, ni paño ni montaje; no se ha creado uno parcial solo con los cargos. Sigue siendo una diferencia.

**Unión `Interior` por defecto.** Toda unión nueva (al añadir o insertar un elemento, moverlo o eliminar el primero)
nace `Interior`. Sin tipo sigue significando `Exterior`: las líneas guardadas no cambian. En Productor solo se ha
observado con `U`; aplicarlo a las demás es una hipótesis. Consecuencia en un conjunto nuevo: la fila superior forma
un bloque, así que cambian los anchos de pieza y un compacto puesto en una pieza abarca todo el bloque.

**Visto en la interfaz, base local.**

- 260007, el caso D1: la unión nace en `Interior`; 555,29 €; despiece de 66 piezas y 2 cargos, de 34,63 y 100,80 €.
  Reabierto y vuelto a guardar, igual y sin duplicar. El impreso no menciona los cargos. A 375 px la página no
  desborda y la tabla se desplaza hasta `Importe`.
- 260008, una `C2` con los dos cargos: `GM653` en la hoja de corte (2 × 1.550) y `PAN16` en materiales (1,6 m²).

**Límites.**

- Las líneas de ventana con cargos guardadas antes (260005 y 260006, solo base local) no tienen esas filas:
  producción dice «Despiece con filas ausentes o sobrantes» hasta volver a guardarlas. La T10 no se ha publicado.
- Los cargos no tienen coste: el coste de materiales de la línea no los incluye y las hojas marcan «Coste
  incompleto» en su artículo.
- Visto, anterior a este cambio y sin tocar: un conjunto con unión `U` no tiene hojas de producción («Material
  incompleto: union-1»), porque esa unión no tiene piezas. Corregido después en local: T12 del
  [relevo](../RELEVO-CODEX-2026-12-23.md).
