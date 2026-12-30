# Guía del diseñador de cerramientos de Productor

Referencia viva de lo que hace cada botón, pestaña y diálogo del diseñador de
cerramientos de Productor, y de su equivalente en Aluminior. Se lee **antes de
operar Productor** (observación en la 0017) y **antes de cambiar el
configurador web**, para no volver a descubrir cada icono desde cero.

- Fuente principal: explicación de Sergio (operador habitual) del 01/11/2026,
  con capturas de la 0017. Las capturas no se versionan.
- Contraste: observaciones fechadas en
  [RECON-CERRAMIENTOS](RECON-CERRAMIENTOS.md) y
  [EVIDENCIA-ESCAPARATE](EVIDENCIA-ESCAPARATE.md); recuentos de la exportación
  local `export_datos/EMP0016` (julio de 2026, no versionada).
- Marcas: **Explicado** (lo dice el operador), **Observado** (visto en
  pantalla en una sesión documentada), **Pendiente** (sin explicar todavía).
  Esta guía no fija el orden de trabajo; eso pertenece al
  [roadmap](../../ROADMAP-PARIDAD-PRODUCTOR.md).
- Se amplía botón a botón según Sergio vaya explicando el siguiente.
  Al añadir uno, actualizar también la tabla de cobertura del final.

## Barra de vista del diseñador

Grupo de cinco iconos junto a los totales `Ancho` × `Alto` del conjunto.
De izquierda a derecha:

| # | Icono | Nombre (tooltip) | Qué hace | Estado |
|---|---|---|---|---|
| 1 | Ojo | `Escaparate de ventanas` | Muestra en el panel inferior el catálogo de estructuras para arrastrar al lienzo | Explicado |
| 2 | Dos paneles (uno naranja) | Propiedades del cerramiento | Cambia el panel inferior a las pestañas de propiedades; abre en `Elemento seleccionado` | Explicado |
| 3 | Cuadro dividido con trazo azul | Seleccionar la siguiente unión | Selecciona la unión siguiente del conjunto y lleva a la pestaña `Unión` | Explicado |
| 4 | Cuadro dentro de cuadro | `Insertar tapajuntas cerramientos` | Pone un tapajuntas alrededor del conjunto entero; queda como un elemento más del `GRUPO` (ver «Tapajuntas del conjunto») | Observado en la 0017 el 27/12/2026 |
| 5 | Persiana (lamas horizontales) | Insertar compacto | Con un hueco seleccionado, abre `Compacto / Registro para el Cerramiento` | Explicado |

Los botones 1 y 2 alternan el contenido del mismo panel inferior: escaparate
o propiedades.

## 1. Escaparate de ventanas (ojo)

**Explicado.** Panel inferior con dos zonas:

- Izquierda: lista de categorías (familias de estructuras). Orden observado:
  VENTANAS CORREDERAS 90º, PUERTAS CORREDERAS 90º, CORREDERAS PERIMETRALES,
  VENTANAS ABATIBLES, OSCILOBATIENTES, PUERTAS BALCONERAS PRACTICABLES,
  PUERTAS DE CALLE, FIJOS ABATIBLES, MALLORQUINAS, FIJOS CORREDERA… hasta
  PREMARCOS DE OBRA, desplazando la lista.
- Derecha: al pulsar una categoría aparecen sus estructuras del catálogo como
  miniaturas, cuatro por página, con `<<` / `>>` para pasar de página.
- Las miniaturas se **arrastran** al lienzo; los puntos verdes marcan dónde
  se anclan (ver [RECON-CERRAMIENTOS §3](RECON-CERRAMIENTOS.md)).

Bajo las flechas, `Pág.` (página actual) y `Total` (número de páginas).
Confirmado por Sergio el 01/11: VENTANAS ABATIBLES tiene 11 páginas y 42
estructuras (familia `003`). Encajan también OSCILOBATIENTES, `Total 10`
con las 40 de la familia `020`, y FIJOS ABATIBLES, `Total 2` con las 8 de la
`005`.

**En Aluminior.** Las categorías y estructuras salen de la misma tabla
importada (`Estructuras`, familias de `FamiliasEstr`): 541 estructuras, de
las que 160 son dibujables hoy ([catálogo real](CATALOGO-REAL-2026-10-02.md)).
Las no dibujables (plegables, mallorquinas, zócalos, curvas, algunas hojas)
no aparecen todavía. Componentes:
`packages/web/app/dashboard/presupuestos/[id]/_components/escaparate.tsx` y
`disenador/catalogo-inferior.tsx` (paginación `Página anterior/siguiente`).

**Código (09/11/2026, prueba con el operador).** En Productor, `Edición de
Línea` acepta el código de la estructura y Enter abre el editor
([RECON-CERRAMIENTOS §5](RECON-CERRAMIENTOS.md)). En Aluminior la casilla
`Código` está en el catálogo inferior y en el diálogo `Añadir ventana`. Enter
o `Elegir` coloca esa ventana, o la elige si el diálogo está abierto. No
adivina prefijos: `2` no es `2O` y `C2` no es `C2P`. `2O+FIJO` equivale a
`2O+ FIJO`. Si no hay una plantilla dibujable con ese código, avisa y no
inserta nada. Las no dibujables siguen sin poder elegirse.

## 2. Propiedades del cerramiento → `Elemento seleccionado`

**Explicado.** El botón abre las pestañas `Elemento seleccionado`, `Unión`,
`Módulo`, `Propiedades del Cerramiento` y `Tapajuntas` (esta última
deshabilitada en todo lo observado). Por defecto se abre `Elemento
seleccionado`, con los datos del elemento elegido en el lienzo o en el árbol:

| Campo | Control | Uso |
|---|---|---|
| Estructura | Código (solo lectura) + descripción en azul | Ej. `2O` VENTANA ABATIBLE DE DOS HOJAS, UNA OSCILOBATIENTE |
| Posición X / Y | mm | Posición del elemento en el conjunto (observado bloqueado: la da el anclaje) |
| Ancho × Alto | mm | Medida del elemento |
| PERFILES | Código + lupa | Serie de perfiles. La lupa abre la búsqueda de series |
| VIDRIO | Icono junquillo + código + icono vidrio + lupa | Vidrio del elemento. La lupa abre la búsqueda de vidrios |
| Acabado | Dos códigos con lupa | Acabado y tonalidad de perfiles (la 2.ª casilla se rellena con `*`) |
| Aca. Acc. | Dos códigos con lupa | Acabado de accesorios. En Aluminior, desde el 16/11/2026, el alta de la línea lo pregunta; vacío conserva la deducción |
| Muestras de color y `HUECO` | Dos cuadros + rótulo rojo | Tipo de pieza seleccionada (Pendiente de explicar) |
| Iconos a la derecha | `P` verde, puerta, escuadra (cartabón), lápiz, casillas | Cartabón: abre `Diseño V3` del elemento (ver «Diseño específico»). Lápiz, `Completar los datos del Componente`: ficha del elemento, con la pestaña `Cargos Adic.` (ver «Cargos y precio del conjunto»); el resto, pendiente |
| `Actualizar` / papelera | Botones | Aplica cambios al elemento / elimina el elemento (borra en cascada lo anclado). En Aluminior, desde el 24/12/2026 (local), al eliminar el primero no se pierden los demás: el siguiente ocupa su sitio |
| `Actualizar todos los elementos` | Botón | Aplica los valores a todos los elementos del conjunto |

### Cotas de fijo y travesaño — hipótesis, 03/11/2026

**Confirmado en parte el 13/11/2026:** en Productor las cotas de división se
editan en `Diseño V3` → travesaño → `Posición` (ver «Diseño V3 observado el
13/11/2026»), no en `Elemento seleccionado`. La ubicación de Aluminior junto a
Ancho y Alto sigue siendo una desviación sin decisión de producto. Antecedente:
el contraste del 02/11 anotó que `Elemento
seleccionado` solo muestra `Ancho × Alto` y que las cotas de división se
editan desde el cartabón (`Diseño V3`). La guía no documenta el punto exacto
dentro de un conjunto. El 03/11 el arquitecto decidió, como hipótesis, mostrarlas
en Aluminior en el panel del elemento, junto a Ancho y Alto. Hay que
confirmarlo en Productor antes de tratar esa ubicación como canónica. No
moverlas a otra pantalla sin esa confirmación.

En Aluminior, al seleccionar el elemento, el panel muestra un campo por cada
cota de `estructura_cotas` que pertenezca a `FI`, `FS`, `VS`, `TD`, `F`, `FD`
o `FZ`. La etiqueta es el nombre del catálogo, o el símbolo si falta; el valor
por defecto se ve como referencia; la unidad es mm. Si el operador no lo cambia,
no se guarda: el motor sigue con el catálogo. Vaciar el campo y pulsar
`Actualizar` quita la cota de instancia. `1OFI` no cambia: sigue con `FIJO
INFERIOR` (`fiMm`) y su geometría, sin un segundo FI.

### Lupa de PERFILES: series

Ventana `Búsqueda` con rejilla `Codigo` / `Descripcion` / `DescripcionVentas`.
Para una estructura abatible lista las series GM abatibles y PVC, entre ellas:
`GMA100`, `GMA55`, `GMA55C16`, `GMA65OPTC16`, `GMA65OHS`, `GMA65OPT`, `GMA75`,
`GMA75C16`, `GMA350`, `GMA50`, `GMA5016`, `GMA50R`, `GMA6016`, `GMA60RL`,
`GMA65`, `GMA76`, `GMA81`, `GMAP`, `GMAPF`, `ELEGANTPVC`.
La descripción lleva prefijo de proveedor (`(GM) ALG 65 OPTIMA (RPT)`); la de
ventas lo omite. **Observado el 01/11/2026:** filtra por tipo de estructura.
Con una `C2` seleccionada solo lista series de corredera (`GMC…`, `GMPC…`).
Con la `2O` lista las abatibles y `ELEGANTPVC`.
**Capturas del 24/12/2026:** correderas 90º, puertas correderas y perimetrales 45º
comparten la misma lista de 31; abatibles, oscilobatientes y balconeras, la misma
de 20. Coinciden con `Conjuntos.TipoPerf` (`C`, `A`), igual a `Estructuras.TipoPerf`.
Las demás familias siguen ese dato, sin captura.

**Observado el 27/12/2026 (0017).** El operador conoce la serie por el nombre:
`DescripcionVentas` es `S-350 EUR` para `GMA350` y `STILO 50` para `GMA50`.
En la base de Productor está en `Conjuntos`, fila con `Codigo` = serie. De las 57
series solo `CRHP` no lo tiene.

**En Aluminior: catálogo importado, interacción distinta.** Las 57 series de
`ConfigSeries` (incluidas todas las de la captura; la fila `*` es configuración,
no serie) están en la tabla `series`.
Los desplegables muestran `código · DescripcionVentas` desde el 27/12/2026 (local;
columna `conjuntos.descripcion_ventas`, migración `0046`, carga
`npm run etl:nombres-serie`); no hay diálogo de búsqueda. Desde el 24/12/2026
(local) filtran por tipo de estructura y omiten las series sin perfiles para el
modelo o el vidrio.

### Lupa de VIDRIO

`Busqueda de Vidrios`, misma rejilla `Codigo` / `Descripcion` /
`DescripcionVentas`. Catálogo muy grande: monolíticos (`VCG4` CARGLASS 4mm),
chapas y paneles (`CHA2X11C`), y dobles acristalamientos codificados
`V410…` (`V410A4` 4/10 ARGON/4, `V410AL33A` 4/10 ARGON/LAMINAR 3+3 ACUSTICO…).

**En Aluminior: importado.** Son artículos de la familia `050`; la
exportación tiene 14.758 y todos los códigos de la captura están. La web los
busca por código o descripción (`_lib/vidrios/buscar.ts`,
`vidrios/campo-vidrio.tsx`). No hace falta extraerlos de la instalación de
Productor salvo que la 0017 actual tenga vidrios posteriores a la exportación
de julio (pendiente de comprobar si se necesita).

### Lupa de Acabado

Diálogo `Búsqueda` pequeño (`Codigo`, `Descripcion`, `Observaciones`). Los 18
acabados: `*` comodín (todos los acabados, precios y descuentos), `ABI`
bicolor anodizado, `AN` anodizado negro, `AVS` anodizado especial, `B` bronce,
`BI` bicolor, `I` acero inox., `K` madera, `KBI` bicolor madera, `L` lacado
blanco, `LT` texturado, `MET` metalizados, `N` negro, `P` plata (lijado mate),
`SC` sin color (sin anodizar), `UNI` único, `V` lacado varios (color), `VS`
lacado especial. Desde el elemento se observaron 13; desde la unión, 18.

**En Aluminior: importado** (tabla `acabados`, 18 filas, mismos códigos).

## 3. Seleccionar la siguiente unión → pestaña `Unión`

**Explicado.** La unión es la pieza que conecta dos ventanas del conjunto. El
botón selecciona la unión siguiente y muestra su pestaña:

| Campo | Control | Uso |
|---|---|---|
| Unión | Código + lupa + desplegable + ojo | Artículo de unión. El ojo abre el escaparate `UNIONES` con dibujos |
| Acabado | Dos códigos con lupa | Acabado propio de la unión. Productor lo guarda en `Acabado` (y `Acabado2`) de la fila hija; en Aluminior, `materiales.acabadoCodigo` de la unión |
| `Longitud de la unión Manual` | Casilla | Permite fijar la longitud a mano |
| Longitud | mm | Se recalcula sola con las medidas y las piezas, salvo con la casilla marcada |
| Grosor | mm, bloqueado | 20 sin artículo; el del artículo si lo hay (GMU038 = 60) |
| Tipo de Unión | Dos iconos | El primero es Exterior y el segundo Interior, que Productor trae marcado (26/12/2026). En Aluminior, desplegable `Tipo de unión` |
| `Actualizar todas las uniones` / `Actualizar` | Botones | A todas las uniones / solo a esta. En Aluminior (18/11/2026), «Actualizar todas las uniones» aplica el borrador de la unión y copia su código (con el grosor de catálogo), `Acabado` y `Aca. Acc.` a las demás; cada una conserva su longitud y su serie. Observado: todas las juntas cambian de código (fase-4/01). Hipótesis: que copie los acabados y no la longitud. Desde el 24/12/2026 la lista solo ofrece las uniones de la serie de los dos elementos contiguos (`EstructurasSeriesAsoc`) y las que no tienen límite |
| Vista previa | Recuadro + casilla | Pendiente |

**Longitud (observado el 27/12/2026, 0017).** Con la casilla sin marcar, Productor
vuelve a calcularla al cambiar medidas o añadir piezas. En una unión vertical toma
la columna más corta de las dos que une, contando lo que cuelga de cada pieza: una
`C2` de 1360 junto a un fijo da 1360, y al añadirle debajo un fijo de 300 pasa a
1660. Aluminior hace lo mismo desde el 27/12/2026 (local,
`core/estructuras/longitud-uniones.ts`) y respeta la escrita a mano. Una línea ya
guardada con una longitud antigua la conserva. El importe no depende de este valor:
el despiece la calcula desde la geometría.

**Tipo de unión (resuelto el 24/12/2026 con la 0016, campo `TipoLatFrente`).**
Exterior (`E`): cada pieza cede media unión. Interior (`I`): las piezas forman un
módulo, reparten por igual lo que quitan sus uniones y una sola persiana las cubre
(1019 y 1020). Solo en uniones laterales de la fila superior. Lo elige el operador;
al crear una, Productor propone Interior (visto con `U` en la 0017) y Aluminior hace
lo mismo desde el 26/12/2026 (`TIPO_UNION_NUEVA`): al insertar, mover o eliminar. Una
línea guardada sin tipo sigue siendo Exterior. Pendiente: si son la «fija» y la «variable» de Sergio. Evidencia:
[desviaciones](DESVIACIONES-PRODUCTOR-2026-12-24.md) y
[ensayo T11](ENSAYO-T10-PRODUCTOR-0017.md) §9.

**Observado el 01–02/11/2026** (ver la
[comparativa](COMPARATIVA-PRESUPUESTOS-2026-11-01.md)):

- Productor no acepta el conjunto con uniones sin configurar. Pide artículo
  **y** acabado: «Debe seleccionar el Perfil de Unión y su Acabado».
- `U` SIN UNION tiene grosor 1. El 2 × 2 de 1200 mide 2401 × 2401 en el
  diseñador, pero la línea se guarda con 2400 × 2400. La longitud de cada
  unión es 1199,5.
- `GMU038` (tubo 60 × 60) **resta** su grosor de las piezas contiguas.
  2O + fijo 400 + 2O mide 2800, no 2920: cada 2O queda en 1160 y el fijo en
  360. Cada unión se despieza como `GM60X60` de la longitud del lado común
  (400) más mano de obra, y vale 4,12 €.
- El código se puede teclear en la casilla `Unión`. El desplegable no
  respondió bien al teclado. El acabado de unión se escribe a mano (`L`).

En Aluminior, sin la migración 0034 el desplegable ofrece los 14 códigos de
reserva (`GMU038`–`GMU041`, `PSU001`–`PSU009`, `U`). Con 0034, Artículos →
Uniones mantiene el catálogo y el configurador lo lee; los dibujos salen de
`dibujo_catalogo` (o de la carpeta local `DIBUJOS\ESTRUCTURAS`) y no se copian al repositorio. Desde el 02/11/2026 las uniones
configuradas restan la mitad de su grosor a cada pieza contigua y miden el
lado común, como en los documentos reales: el 2 × 2 con `U` mide 2400 × 2400
y 2O + fijo 400 + 2O con `GMU038` mide 2800. Las líneas anteriores conservan
su geometría (ver
[comparativa](COMPARATIVA-PRESUPUESTOS-2026-11-01.md#reparto-de-uniones-corrección-del-02112026)).

Catálogo observado: `GMU038` tubo 60×60, `GMU039` 40×40, `GMU040`/`GMU041`
40×60 (Dto 40/60), `PSU001`–`PSU008` (H unión para compactos y esquineros) y
`SIN UNION`. Efecto medido en el ancho total y reparto de grosor:
[RECON-CERRAMIENTOS](RECON-CERRAMIENTOS.md), brecha abierta en
[PARIDAD-PRODUCTOR](PARIDAD-PRODUCTOR.md).

**En Aluminior: parcial.** Las uniones existen como elemento entre módulos
(`editor-union.tsx`, lista `Elementos y uniones`) con código, longitud y
grosor (bloqueado en solo lectura). Desde el 07/11/2026 la barra superior del configurador (`disenador/barra-disenador.tsx`, `disenador/opciones-cerramiento.tsx`) incluye el botón explícito `Uniones` (y `Siguiente unión` dentro de `EditorUnion`), que prioriza la primera unión sin configurar y recorre circularmente las uniones del cerramiento, marcando en rojo (`data-pendiente="true"`) cuando queda alguna pendiente; además, el alta de ventanas queda unificada en `Cerramiento` con las pestañas `Catálogo`, `Propiedades`, `Uniones`, `Opc.Herraje`, `Cargos Adic.` y `Acristalamiento` en la misma barra. Desde el 26/12/2026 `Cargos Adic.` está activa y muestra los cargos del elemento seleccionado (`disenador/panel-cargos.tsx`). Quedan pendientes el tipo
fija/variable, acabado de unión, casilla de longitud manual (la longitud escrita se
respeta sin casilla) ni escaparate de
uniones con dibujo.

## 5. Insertar compacto

**Explicado.** Con un **hueco** seleccionado, el botón abre el diálogo
`Compacto / Registro para el Cerramiento`, que añade el cajón de persiana:

| Sección | Campos | Uso |
|---|---|---|
| Compacto | Código + lupa + desplegable + dos iconos; `Cajón` (desplegable) | Cajón de persiana y su medida |
| | Acabado: dos códigos con lupa + `#` | Acabado del compacto |
| Registro de Persiana | Código + lupa + desplegable + dos iconos; `Cajón` 300 mm | Alternativa de registro (Pendiente de explicar) |
| | Acabado: dos códigos con lupa + `#` | |
| Guías | Izquierda / Derecha: código + ojo + lupa | Conjunto de guía de persiana (familia 051); su perfil es el componente `GP` |
| Forzar medidas manuales | Altura total, Largo guía izq., Largo guía der. (mm) | Sustituyen el cálculo automático |
| Botones | `Aceptar`, `Cerrar`, papelera | Aplicar, salir sin aplicar, quitar el compacto |

**En Aluminior (09/11/2026):** el panel del elemento agrupa el compacto en un bloque propio: modelo
(COM001–COM017), cajón (155/185/200; por encima de 1.600 mm propone 185), descontar del hueco, guía
izquierda y derecha (familia 051, al elegir la izquierda copia a la derecha si esa está vacía) y las
opciones del catálogo con su título (`Guía Central`, accionamiento, vuelos). El cajón se dibuja sobre la
ventana; las guías laterales, solo si se han elegido. Al elegir un compacto se marcan las opciones
predeterminadas del catálogo, así la ventana se valora sin que el operador conozca `G1O0`. La tabla
`estructura_opciones_accesorio` de la base que usa la web está vacía (0 filas, observado el 09/11/2026);
el despiece usa el catálogo exportado de EMP0016 cuando la base no tiene predeterminadas. Las guías
izquierda/derecha son **conjuntos de la familia 051** (GMG001-GMG014, PSG001-PSG011), como en Productor; el
perfil es su componente `GP` (`GMG010` → `GM6805L`). Desde el 10/11/2026 entran en el precio: por lado,
1 perfil a metro lineal de largo = alto del compacto − cajón y 5 minutos de `MOCOMP`. Desde el 12/11/2026
la regla está contrastada (ver «Contraste del 12/11/2026», abajo) y la línea ya no sale con aviso; además
las guías estrechan la ventana y el compacto toma el acabado de la ventana. `PSG90`, `PSG100`, `PSG120` y
`PSG120L` no tienen PVP en EMP0016: el selector las marca «sin precio» y la línea queda sin valorar.
Productor, en cambio, las suma a 0 (desviación deliberada: un precio ausente no es un cero). Sin
contrastar: el caso sin descontar el cajón. Registro de persiana y largos manuales de guía siguen sin reproducir.
  Con `Guía Central: Sí`, Aluminior pide «Guía central desde dcha. (mm)» (`CGC`); vacía va al centro
  (30/12/2026). Cómo lo pide Productor está sin observar.

**Persiana sobre una columna (24/12/2026, 260673 y 0016).** Si de la ventana cuelga otra pieza por una unión
horizontal, el compacto se valora al alto de toda la columna y el cajón se propone por ese alto (más de
1.600 mm, 185). Una pieza que solo está debajo, sin unión propia con ella, no cuenta. En la 0016 acierta la
altura en 26 de 29 compactos. Con un tubo de unión al lado (40 o 60 mm) Productor corrige la medida al añadir
la unión y descuenta el cajón (operador, 24/12/2026; 260673, 1116 y 1339); con uniones finas, no. Sin explicar:
la segunda columna de 1339. Aluminior lo calcula en `columna-compacto.ts` y ofrece `Altura total (mm)`, equivalente a
`Forzar medidas manuales`. Hipótesis: un hueco invisible o una pieza con compacto propio cortan la columna.

**Ancho bajo una unión vertical (24/12/2026, 260673 y 0016).** La unión recorta media anchura a las dos piezas
que une y a todo lo que cuelga de ellas, y el tubo horizontal se corta a ese ancho. Si la pieza colgada tiene su
propia unión en el mismo lado, Aluminior descuenta solo una; Productor suma las dos en 775, 864 y 1195, no en 1180.

### Contraste del 12/11/2026 (empresa de pruebas, presupuesto 260504)

**Observado** con la mochila en el equipo del titular. Dos líneas montadas en el diseñador, ambas 2O con
ELEGANTPVC, VCG4, acabado `L` `*`, accesorios `UNI` y `COM001`; despiece leído de la MDB de la 0017 en
solo lectura (volcado privado en `output/contraste-guias-20261112/`).

| | Caso A | Caso B |
|---|---|---|
| Hueco | 1.200 × 1.200 | 1.200 × 1.700 |
| Cajón que propone | 155 | 185 |
| Guías | GMG010 a ambos lados | PSG002 solo a la izquierda |
| Ventana valorada | 1.094 × 1.045 | 1.160 × 1.515 |
| Compacto (`COMPVAL`) | 1.200 × 1.200, 1,50 m² (mínimo) | 1.200 × 1.700, 2,04 m² |
| Guía | 2 × `GM6805L` de 1.045 (1,05 ml cada una) | 1 × `PSG100` de 1.515, sin PVP: suma 0 |
| `MOCOMP` | 15 + 5 + 5 min | 15 + 5 min |
| Línea | 630,47 € | 720,15 € |

Reglas que salen de ahí:

- **Las guías estrechan la ventana.** El ancho de la ventana es el del hueco menos el `DescuentoGuia`
  de cada guía colocada (`Conjuntos`, familia 051): GMG010–014 = 53; GMG001–004 = 40,5; PSG001–005 = 40;
  PSG006/008/009 = 45; PSG007 = 46; PSG010 = 47,5; GMG006–008 = 2; PSG011 = 1,5; GMG005/009 = 0.
  El compacto conserva el ancho del hueco. El dibujo lo refleja: el cajón ocupa todo el ancho y la
  ventana queda más estrecha, con el hueco seleccionado en azul alrededor.
- **El cajón resta su altura** a la ventana (`compDtoHuecoSN` marcado por defecto) y el compacto se
  mide con el alto del hueco. La descripción sigue diciendo 1.200,0 x 1.200,0.
- **Largo de la guía** = alto del hueco − cajón; **5 minutos de `MOCOMP` por guía**, además de los 15 de
  la plantilla del compacto. El metraje se redondea por pieza (1.045 → 1,05).
- **Acabado.** Al elegir el compacto se rellena con el acabado de la ventana (`L` `*`), no con el de
  accesorios (`UNI`); lamas, guías y accesorios del compacto (`CompAccAca…`) van en ese mismo acabado.
- **Cajón:** con alto 1.700 propone 185 (confirma el tramo por encima de 1.600).
- **Copia de guía:** teclear la izquierda y pulsar Tab copia el código a la derecha; elegirla con la lupa
  no. Se puede vaciar la derecha y aceptar con una sola guía.
- La lupa de guías lista 14 `GMG`, 11 `PSG` y `G` SIN GUIAS, con la descripción del conjunto
  («(GM) GUIA PARA RECOGEDOR 110MM RPT (6805L)»). La descripción de la línea añade, tras el compacto,
  la de la guía izquierda.
- La línea `GRUPO` guarda `Ancho` 1.094 (el de la ventana) y `Largo` 1.200.

En una fila de varias piezas con unión, el presupuesto 970 de EMP0016 (copiado en 1034, albarán 280 y
factura 365: cuatro C2 con COM005 y GMG010 a ambos lados) da dos descuentos en la primera pieza
(1.070 → 964) y uno solo en las tres siguientes (1.469 → 1.416; 1.070 → 1.017). Comprobados todos los
`GRUPO` con `CerrCodGuiaI/D` de `EMP0013`–`EMP0016` (25 en `VPRES` más `VALB 280` y `VFAC 365`; 21
cerramientos multicolumna con 59 módulos con guías), el 100 % cumple la regla de `descuento-guias.ts`:
la primera columna por la izquierda descuenta ambas guías y todo módulo con otra pieza a su izquierda
descuenta solo `guiaDerecha`, incluso cuando la pieza contigua izquierda es un fijo sin compacto
(`EMP0013` presupuestos 159 y 269; `EMP0014` presupuestos 1042 y 1074). En los 3 cerramientos que apilan
un módulo debajo de otro que lleva compacto con guías (`EMP0013` 269 y 596; `EMP0015` 330; ninguno en la
0016), las guías verticales estrechan también el módulo inferior en la misma medida.

Además, contrastados los `GRUPO` multifila con compacto de `EMP0013`–`EMP0016` (más de 50 casos):
- **`VAccesorios.nModulo` (`1..N`, familia 100) numera siempre las columnas de la fila superior**
  (`modulosSuperioresCerramiento`, `indiceModuloCompacto` en `compacto-cerramiento.ts`), es decir, los
  módulos cuya cadena de anclajes desde el módulo raíz no pasa por ninguna unión horizontal (`UnionVH = 'H'`),
  incluso cuando un fijo inferior tiene `Orden` menor que una ventana superior (`EMP0016`: presupuestos 871,
  881, 1029, 1124, 1263, 1339 y 1368).
- **Subacabados del compacto (`CompAccAcaLamas`, `CompAccAcaGuias`, `CompAccAcaAcc`):** en las 351 filas de
  plantilla de `COM001`–`COM017`, `COMPVAL` se tarifa siempre en `VAccesorios.Acabado` (o el acabado de la
  ventana si aquel viene vacío, como en `VFAC 365`), mientras que `CompAccAcaGuias` se aplica al perfil de
  las guías laterales (`GUIAIZ`/`GUIADE` en `guias-compacto.ts`). Sin guía central (`!GuiaCentralSN`), un
  valor distinto en `CompAccAca*` no altera `COMPVAL` (confirmado en los 7 `GRUPO` de la 0016: 937, 1234,
  1239, 1264, 1265, 1274 y 1287, que coinciden al céntimo).

**En Aluminior (12/11/2026, commit `30dbc16` + reglas de compacto en GRUPO):** `descuento-guias.ts` (core)
guarda la tabla y `valorarCerramiento` resta el descuento al ancho de la ventana y devuelve el del hueco al
compacto. `compactoEfectivoModulo` toma el acabado de la ventana y pasa `acabadoGuias` cuando existe. En el
banco de contraste de `GRUPO` de la 0016 (225 `GRUPO`, 186 documentos), tras `30dbc16` (72 / 101 / 39 / 13
frente a 24 / 91 / 97 / 13 en `3504eb4`) y estas reglas se alcanzan **83 coinciden al céntimo**
(`190.858,31 €`) / **90 difieren** (`271.666,29 €`) / **39 sin valorar** (`135.776,95 €`) / **13 no
reproducibles** (`40.327,66 €`), con 114 recetas iguales y 172 repartos de unión coincidentes. Mismo caso A
montado en la web local con el catálogo real: 630,47 €, IVA 132,40 € y total 762,87 €, igual que Productor;
antes daba 636,31 € (guías en `UNI` a 20,61 €/m y ventana sin estrechar). Caso B: mismas filas de compacto;
queda sin valorar por `PSG100` sin PVP. Sin compacto con guías: 595,76 €, igual que la observación del
01/11. Diferencias que quedan en la UI: la opción de guía muestra la descripción del perfil («GUIA COMPACTO
DE 110 MM») y no la del conjunto; la descripción de la línea no añade la guía ni la serie con su nombre
(DG1b); el lienzo no estrecha la ventana ni marca el hueco; la fila guarda 1.200 de ancho y no 1.094; el
panel no deja elegir el acabado del compacto.

Lupa de compacto: los 17 de la familia `100`:
`COM001` cajón de PVC con lama de aluminio térmica; `COM002`–`COM004` cajón
cuadrado de PVC con lama térmica (s/g, + 1 tapa c/g, + 1 tapa s/g);
`COM005`–`COM008` Decorbox (misma pauta); `COM009`–`COM012` Rectobox (misma
pauta); `COM013`–`COM016` cajón cuadrado con lama autoblocante (c/g, s/g,
+ 1 tapa c/g, + 1 tapa s/g); `COM017` paño térmico.

Medida del cajón: **155, 185 o 200 mm**. Observado en la ficha de línea:
elegir `COM001` con alto 1200 rellena `Caj 155` solo; según el vídeo, alto
> 1600 fuerza 185. El cajón **resta su altura** al alto de la ventana (1200 →
1045) y el compacto se valora a la medida total. Aceptar sin guías avisa
`Ha seleccionado Compacto o Registro, pero no ha seleccionado Guías de
Persiana. ¿Desea Continuar?`.

Observado el 01/11/2026 en el diseñador (2O de 1200, ELEGANTPVC, VCG4, L):
`COM001` rellena `Cajón` 155 y acabado `L` `*`. Al aceptar sin guías **no**
apareció el aviso. El cajón se dibuja sobre la ventana, cuya descripción
sigue en 1.200,0 x 1.200,0. La línea vale 595,76 € (514,31 de la ventana más
81,45 del compacto) y añade «CAJON DE PVC CON LAMA DE ALUMINIO TERMICA» a la
descripción. Hipótesis: el aviso de guías y la resta del cajón dependen de
entrar por la ficha de línea y no por el diseñador.

**En Aluminior:** el párrafo del 09/11/2026, arriba, es el estado vigente. Esta
frase de «función sin modelar» quedó superada por E5 y por el bloque del panel.


## Recorrido de composición en el lienzo

**Explicado** por Sergio el 01/11/2026 con siete capturas de la 0017, una por
acción. Así se monta un conjunto en Productor:

1. En el escaparate, categoría OSCILOBATIENTES: se arrastra `2O` (dos hojas,
   la derecha oscilobatiente) al lienzo vacío. Queda en el origen.
2. FIJOS ABATIBLES: se arrastra un fijo de un hueco y se suelta en el anclaje
   **inferior izquierdo** de la `2O`. Queda debajo, alineado a la izquierda y
   del mismo ancho.
3. OSCILOBATIENTES: segunda `2O`, soltada en el anclaje **superior derecho**
   de la primera. Fila superior con dos ventanas y el fijo debajo de la primera.
4. FIJOS ABATIBLES: otro fijo a la derecha de la segunda `2O`.
5. Se pulsa en ese fijo y `Elemento seleccionado` muestra `0` FIJO DE 1 HUECO,
   `Posición X 2440`, `Y 0`, perfiles `ELEGANTPVC`, vidrio `V`, acabado `L`
   `*` y accesorios `UNI` `*`. Se cambia a **400 × 400** y se pulsa
   `Actualizar todos los elementos` para que el lienzo lo refleje.
   X 2440 = 1200 + 20 + 1200 + 20: dos ventanas de 1200 más dos uniones sin
   artículo de 20 mm, lo que confirma que la unión por defecto suma su grosor
   ([RECON-CERRAMIENTOS](RECON-CERRAMIENTOS.md)).
6. Con el fijo seleccionado se pulsa el **cartabón** (icono de escuadra a la
   derecha del panel) y se abre `Diseño V3`, el editor del diseño de ese
   elemento (ver abajo).
7. Ahí el elemento se convierte en **invisible**. Al `Aceptar`, el fijo sigue
   en el conjunto pero no se dibuja: en el lienzo queda el hueco vacío y, al
   seleccionarlo, solo se ve una franja azul en el borde.

Limitaciones de Productor que señala Sergio: una pieza solo se coloca en un
anclaje libre (derecha arriba o izquierda abajo de otra). Si no encaja donde
se quería, hay que eliminarla y volver a arrastrarla. Además, eliminar una
pieza borra en cascada todo lo que está anclado a ella.

### En Aluminior

- **Debajo: verificado y hecho visible el 01/11/2026 (DS2, primer paso).**
  En la web local con el catálogo real, la inserción debajo ya funcionaba:
  existe desde la fase 3 (anclaje `abajo` en
  `core/estructuras/composicion-cerramiento.ts`). Pero solo se llegaba a ella
  con dos puntos verdes diminutos, que aparecían únicamente con una miniatura
  preparada. Los `+` visibles solo ofrecían izquierda y derecha, y la barra
  solo «Colocar X a la derecha». Por eso Sergio no lo encontraba. Cambio:
  `anclajeInferior` (core, `insercion-lateral.ts`) elige el anclaje inferior
  del elemento seleccionado y, si está ocupado, el inferior libre más bajo y
  más a la izquierda. El lienzo tiene un tercer `+` («Añadir ventana debajo»)
  y la barra, «Colocar X debajo» junto a «a la derecha». Reproducido el
  recorrido de las capturas (2O, fijo debajo, 2O a la derecha, fijo debajo de
  esta): conjunto de 2420 × 2420 y fijos en Y 1220. Escritorio y 375 px sin
  desbordamiento.
- **Mover una pieza colocada: implementado el 01/11/2026 (DS2), desviación
  deliberada de Productor**, donde hay que eliminarla y volver a arrastrarla.
  Decisiones de Sergio: recolocar en anclajes (no coordenadas libres) y las
  piezas colgadas de la movida **se quedan fijas**.
  - Ratón: se arrastra la pieza; pasados 6 px aparecen los destinos válidos
    (puntos verdes), el más próximo dentro del radio de captura se resalta
    (ajuste magnético) y al soltar se recoloca. Soltar lejos cancela.
  - Teclado: `Mover elemento` en el panel; los destinos son botones
    enfocables («Mover a la derecha del elemento N») y Enter los aplica.
    `Cancelar mover` o Escape cancelan. El foco vuelve a la pieza movida.
  - Reglas (core `mover-modulo.ts`): la pieza conserva identidad, medidas y
    materiales. Cada pieza que colgaba de ella se re-ancla a un vecino que la
    deje exactamente donde estaba; si alguna no puede, el movimiento se
    rechaza con aviso. Las uniones afectadas nacen sin configurar, porque unen
    piezas distintas. Desde el 06/11/2026 el primer elemento también se mueve:
    la referencia pasa al primer elemento restante que deje a todos en su
    sitio. Un elemento único no se mueve. Solo se ofrecen destinos sin solapes.
  - Efecto en la lista: los elementos se reordenan para que cada pieza siga a
    aquella de la que cuelga, así que su índice puede cambiar.
  - Verificado en la web local: en el 2 × 2 de las capturas, arrastrar la 2O
    derecha bajo el fijo izquierdo deja el fijo derecho en su sitio
    (2420 × 3640); por teclado vuelve a su posición (2420 × 2420). Guardada,
    recargada y conservada como GRUPO «sin valorar» (sin vidrio ni uniones
    configuradas: no da un falso cero).
  - Deshacer y rehacer (06/11/2026, decisión de Sergio, sin equivalente
    observado en Productor): un paso por cada cambio del conjunto (colocar,
    mover, eliminar, sustituir, aplicar medidas, materiales o uniones).
    Ctrl+Z deshace; Ctrl+Y o Ctrl+Mayús+Z rehace; botones «Deshacer» y
    «Rehacer» en la barra. No actúan dentro de un campo de texto, ni con
    borradores sin aplicar, una inserción o un movimiento a medias. Se
    conservan 100 pasos mientras el diseñador está abierto.
  - Pendiente: prueba de Sergio.

## Diseño específico (cartabón) y elemento invisible

**Explicado** en el paso 7. La ventana `Diseño V3` (de la estructura
seleccionada) contiene:

- Barra superior: `Aceptar` (verde), grabar (disquete), **X roja** (elimina el
  elemento seleccionado del diseño; no cancela), **cuadrado blanco**, varita,
  dos iconos de hoja, arco, reguladores. A la derecha, zoom (ajustar,
  acercar, alejar).
- Lienzo con el dibujo técnico del elemento.
- Derecha: pestañas `Elementos` y `Escaparate`. El árbol del fijo muestra
  `Marco Normal` → `Vidrio`. Debajo, pestaña `Estructura` con Ancho/Alto,
  Perfiles, Vidrio, Acabado y Accesorio, cada uno con su lupa.
- Pie: `Cursor` (x : y), dos campos de cota, `Recalcular Dimensiones`,
  `Propiedades Estructura` y `Mostrar/Ocultar Propiedades`.

**Curvas y Formas (arco de la barra), 23/12/2026.** En Aluminior está en
`Diseño específico` → `Marco`: `Recta`, `Inclinada (Izquierda)` o `Inclinada
(Derecha)`. `Hi`/`Hd` es la caída en mm; `Li`/`Ld`, su recorrido, es siempre el
ancho completo. La regla sale de diseños guardados, no de operar ese diálogo:
[lado inclinado](EVIDENCIA-LADO-INCLINADO-2026-12-23.md).

**Estado en Aluminior, 25/12/2026.** El botón `Diseño específico` queda deshabilitado cuando el modelo no permite generar la plantilla inicial. Segunda pasada del 25/12: se admite ahora la pareja practicable de tipo 7 del catálogo, incluidos 2FL y sus tres cristales editables. La plantilla inicial reproduce el despiece agregado y el precio de catálogo; el cambio de apertura a oscilobatiente derecha y los barrotillos se contrastaron con el desglose del 260654 y se guardaron en la ficha QA. Verificado en escritorio y viewport móvil 390×844. La edición de curvas y los modelos no admitidos siguen pendientes. Se reprodujeron los dos `03V` inclinados y la puerta `1PFS` del 260663 mediante la interfaz, con cotas acreditadas, y cuadró la base de 1.554,00 €.

### Diseño V3 observado el 13/11/2026 (empresa de pruebas, presupuesto 260507)

**Observado** por visión en la 0017 con un fijo `0` de 1.200 × 1.200,
`GMA350`, `VCG4`, `L`. El presupuesto 260507 se queda como referencia.

- **Barra:** `Aceptar`, grabar, X roja, cuadrado blanco (invisible), varita,
  `Igualado horizontal de vidrios` (rótulo leído) y su pareja vertical
  (rótulo no leído: hipótesis), arco y reguladores (sin observar).
- **Clic derecho sobre el vidrio:** `Añadir Travesaño`, `Añadir Barrotillo
  Interior`, `Añadir Veneciana Interior`, `Añadir Barrotes de Tubo`,
  `Añadir Contraventana >`, `Eliminar`, `Eliminar Todos`.
- **Añadir Travesaño:** parte el hueco en dos y **quita el vidrio**; el panel
  inferior pasa a `Travesaño` con dos pestañas:
  - `Posición`: Horizontal (Arriba), Horizontal (Abajo), Vertical
    (Izquierda), Vertical (Derecha) — `TipoTrav` `HA`, `HB`, `VI`, `VD`.
    `Propiedades`: `Equidistante` con `+`/`−` y número de huecos; `Cota
    Fija` en mm (`TipoCota = 2`, `Cota`); `Fija desde elemento Exterior`
    (mm = mm interior); `Cota Variable` con `Nombre`, `Símbolo` y `Cota por`
    (así nacen `FI`, `FS`… del catálogo). **Confirma** que las cotas de
    división se editan aquí y no en `Elemento seleccionado`.
  - `Principal`: `Tipo Travesaño` (Ventana, Puerta (A), Zócalo (A)), perfil
    del travesaño de marco (`GM303` en `GMA350`) y `Otros Perfiles…`.
- **Escaparate interno** (pestaña `Escaparate`): `Marco`, `1 Hoja`, `2 Hojas`,
  `3 y 4 Hojas`, `Mas Hojas`, `Plegables`, `Superficies` y `Accesorios`.
  En `Superficies` hay vidrio, panel, lamas y barrotillos, y un segundo grupo
  `Añadir a Todos los Huecos`. Se aplican con **doble clic** y con un hueco
  seleccionado; con el travesaño seleccionado responde «Imposible agregar
  Vidrio.».
- **Vidrio de un hueco:** al seleccionar un cristal el panel pasa a `Vidrio`
  (`Principal` / `Avanzada`) con `Vidrio`, `Acabado` y `Genérico`. Teclear
  el código y `Tab` funciona (`VCG6`). Ese vidrio se guarda en el nodo
  (`EstructurasDiseño.Vidrio`) y solo cambia ese cristal.
- **Qué guarda:** al aceptar, la línea queda con `DisEspecificoSN`, el árbol
  en `EstructurasDiseño` (`TipoDoc = VPRES`) y **su propia plantilla de
  despiece** en `EstructurasArticulos` (`TipoDoc = VPRES`, mismas `nDoc` y
  `nLinEstr`), con las cotas ya sustituidas (`300`, `L-300`).
- **Precio del caso:** 236,96 € (travesaño `GM303` de 1.157,6; vidrio `VCG4`
  arriba y `VCG6` abajo, este con junta interior `GM4089` en lugar de
  `GM4090`). Aluminior, con la plantilla y el vidrio del documento, da
  236,96 €; con la plantilla de catálogo, 153,31 €.

#### Juego de casos del 13/11/2026 (0017, presupuesto 260508, `Id` 1316)

**Observado** por visión. Fijo `0` 1.200 × 1.200, `GMA350`, `VCG4`, `L`
salvo indicación. Precio de la línea `GRUPO` leído de `VPresupuestosLin` en
la copia `export_datos/contraste-2026-11/fuentes/EMP0017/copia-aluminio-20261113.mdb`;
volcados en `output/diseno-especifico-20261113/casos-0017/`
(`EstructurasArticulos`, `EstructurasDiseno`, `VPresupuestosLin`,
`VDatosLinEstr`, `VPresupuestos`). Todas las líneas de estructura quedan con
`DisEspecificoSN = True`.

| Caso | Diseño | Línea (`nOrden`) | `nLinEstr` | Precio |
|---|---|---|---|---|
| 1 | Travesaño vertical equidistante, 2 huecos | 1 | 497020 | 191,67 € |
| 2 | Travesaño horizontal equidistante, 3 huecos | 2 | 497065 | 233,54 € |
| 3 | Horizontal (Abajo) a cota fija 400 | 3 | 497121 | 192,99 € |
| 4 | Horizontal (Abajo) a cota fija 300 y vertical equidistante en el hueco inferior | 4 | 497166 | 238,93 € |
| 5 | Cota Variable FI 300 | — | — | **saltado**: `Cota Variable` está deshabilitada al añadir un travesaño (dos intentos) |
| 6 | Horizontal (Abajo) a 300 y hoja practicable (`1 Hoja`, primer icono) en el hueco inferior | 5 | 497221 | 351,45 € |
| 7 | Igual que 6 con oscilobatiente (`1 Hoja`, tercer icono) | 6 | 497300 | 394,16 € |
| 8 | Sin travesaño, barrotillo interior `BI` `L`, 2 horizontales y 1 vertical; vidrio del cristal `VGS616AL33I` (ver abajo) | 7 | 497375 | 322,40 € |
| 9 | Caso 1 en `ELEGANTPVC` (`VCG4`, `L`) | 8 | 497406 | 220,26 € |
| 10 | `1OFI` de catálogo 800 × 2.000 `ELEGANTPVC`, `VCG4`, `L`; `Cota por` del fijo inferior de 300 a 500 | 9 | 497453 | 460,24 € |

En el árbol (`EstructurasDiseño`): travesaño `Tipo 6` con `TipoTrav`
(`VI`, `HA`, `HB`), `TipoCota` 0 equidistante (`OperacionEqui` = huecos),
2 cota fija, 1 variable (caso 10: `Cota 500`, `Simbolo FI`); hoja `Tipo 3`;
barrotillo `Tipo 7` colgando del vidrio `Tipo 5`. En `VDatosLinEstr` queda
además una fila suelta (`nVLinea 497012`, sin línea en `VPresupuestosLin`),
anterior a esta sesión: no es un caso.

Visto por primera vez en esta sesión:

- **Cota Variable** solo existe si el travesaño viene del catálogo: en la
  `1OFI` el travesaño `Trav. Marco ( de abajo)` trae `Cota Variable` marcada
  (gris) con `Nombre FIJO INFERIOR`, `Símbolo FI`, `Cota por 300`, y se puede
  cambiar `Cota por`. En el caso 10 (`497453`), cambiar `Cota por` a `500`
  guardó `Cota = 500` en `EstructurasDiseño`, pero en `VPresupuestosLin`
  Productor mantuvo la variable ya instanciada en la línea (`FIJO INFERIOR:
  300,0`, cortes `300` y `1700`, `460,24 €`). En Aluminior, guardar el diseño
  sobre `1OFI` propaga `500` a `fiMm` (`449,30 €`, desviación documentada para
  evitar esa discrepancia silenciosa) y con `fiMm = 300` coincide al céntimo
  (`460,24 €`). En un travesaño añadido a mano la opción está gris y no
  se puede elegir.
- **Cota fija:** el campo valida cada cambio; si queda un valor imposible
  sale «Cota para travesaño no válida.» y se pone a 0. Borrar con
  `Fin` + retroceso y teclear el número entero.
- **Clic derecho sobre un hueco vacío** (`MARCO`): `Añadir Vidrio`,
  `Añadir Vidrio a Todo`, `Añadir Barrotes de Tubo`, `Añadir Barrotillo
  Exterior`, `Añadir Travesaño`, `Añadir Mallorquina Fija`, `Añadir
  Mallorquina Regulable`, `Añadir Panel Machihembrado`, `Añadir
  Contraventana >`, `Curvar`, `Eliminar`.
- **Barrotillo interior:** con `VCG4` responde «El vidrio VCG4 'CARGLASS
  4mm' NO Admite Barrotillo Interior al vidrio.». Los `BI` reales de la
  0016 (24 de 24 en la copia del 31/10) llevan `VGS616AL33I` en el nodo;
  con ese vidrio (descripción «DOBLE») sí se añade. Panel `Barrotillo`:
  artículo (`BI`, «BARROTILLO INTERIOR AL VIDRIO») con desplegable,
  `Acabado`, `Cantidad` horizontales/verticales con `+`/`−`, `Separación
  entre ejes (Info.)` y botones `Copiar Sin Alinear` / `Copiar Alineado`.
- **Hoja en un hueco:** panel `Hoja` (`Principal`, `Accesorios`,
  `Avanzada`): `Tipo Hoja` (Ventana, Puerta), `Hoja Inferior` (Hoja
  Interior, Zócalo Interior, Hoja para Marco Abierto), `Apertura` (Interior,
  Exterior), perfiles `GM301` sup/inf/iz/de y `GM302` inversora en
  `GMA350`, `Otros Perfiles` (`GM310`, `GM322`, `GM323`) y `Tipo de Corte`.
  Tras meter la hoja, `Añadir a Todos los Huecos` pone vidrio también en la
  hoja.
- **Elemento seleccionado:** esta vez teclear serie, vidrio y acabado + `Tab`
  sí funcionó (`GMA350`, `ELEGANTPVC`, `VCG4`, `L`).

En los 225 `GRUPO` de 2026 (copia del 31/10) hay 170 elementos con diseño
específico y precio, en 83 `GRUPO`: cota de
un travesaño cambiada, travesaños añadidos, una hoja metida en un hueco de un
fijo, otro tipo de hoja, otro vidrio en un hueco y barrotillos interiores.

Para el elemento invisible: se pulsa sobre el dibujo y luego el **cuadrado
blanco** junto a la X roja; se acepta. Uso según Sergio: representar en el
conjunto un espacio que **no se instala**, normalmente una viga o un trozo de
pared, pero que debe aparecer en el documento.

Datos (exportación local de julio, solo lectura): `EstructurasDiseño.bInvisible`
solo es `True` en nodos de tipo 6 (divisiones entre hojas): 683 nodos de
catálogo y 143 en documentos. Aluminior ya los modela como
`division-invisible`. Ese campo **no** es el elemento invisible completo.

**Campo identificado el 02/11/2026** (lectura de copias, solo lectura; ver
[contraste de presupuestos](CONTRASTE-PRESUPUESTOS-2026-11-02.md)): el
elemento invisible es una línea de estructura con `DisEspecificoSN` (en
`VDatosLinEstr` y en `VCerramientosLin`) cuyo diseño de documento
(`EstructurasDiseño`, `TipoDoc = VPRES`, misma `nDoc`/`nLinEstr`) tiene **un
único nodo de `Tipo = 19`** en lugar del árbol `Marco Normal` → `Vidrio`.
`VDatosDiseño` conserva su `DisAncho`/`DisAlto` (400 × 400 en el caso 3) y la
línea guarda `anchoHueco`/`largoHueco` nominales. Observado en 8 de 8: 2 en la
0017, 3 en la 0016 y 3 en la 0015; todos con precio 0, sin despiece y dentro
de un `GRUPO`. `DisEspecificoSN` solo no basta: marca también diseños
específicos con precio (cartabones, divisiones).

**Observado el 02/11/2026** en la 0017. Sergio montó 2O + fijo 400 × 400
invisible + 2O con uniones `GMU038`; ver la
[comparativa, caso 3](COMPARATIVA-PRESUPUESTOS-2026-11-01.md):

- **Dibujo:** el hueco del fijo queda en blanco. Al seleccionarlo, solo se ve
  un contorno azul fino. Las uniones a sus lados se dibujan como tubos de
  400 mm, la altura del fijo.
- **Precio y despiece:** la línea de estructura del fijo existe
  (`FIJO DE 1 HUECO`, 400 × 360) con precio **0** y sin piezas de despiece.
  Las uniones sí se valoran: 4,12 € cada una.
- **Ancho y uniones:** cuenta en el ancho total (2800 = 1160 + 60 + 360 + 60
  + 1160) y en las uniones, que se mantienen y restan su grosor.
- **Documento:** la descripción del `GRUPO` incluye «FIJO DE 1 HUECO DE
  MEDIDAS : 400,0 x 400,0» con color, serie y vidrio. El PDF de Productor no
  se ha emitido todavía.
- Al pasar al día siguiente, el conjunto salió sin serie, vidrio ni acabado,
  y Productor no lo aceptó hasta rellenarlos («Datos incompletos para el
  Elemento»).

**En Aluminior (07/11/2026, DS3, rama `feat/ds3-hueco-panel`):** botón
«Convertir en hueco» en el panel del elemento (y «Volver a ventana» para
deshacerlo; también entra en Deshacer/Rehacer). Se guarda como
`invisible: true` en el módulo (composición v3). Valoración: origen completo a
0 € sin piezas y sin consultar catálogo (regla `ELEMENTO_INVISIBLE`); las
uniones a sus lados se valoran (GMU038 = 4,12 €, como en Productor). Cuenta en
el ancho/alto y se mueve como cualquier elemento. La descripción del `GRUPO`
lo incluye como «FIJO DE 1 HUECO DE MEDIDAS : 400,0 x 400,0» con color, serie
y vidrio. Dibujo: en el lienzo, contorno discontinuo para poder seleccionarlo
(desviación deliberada: en Productor solo se ve al seleccionarlo); en la
miniatura y el PDF, en blanco. Sigue sin existir el editor `Diseño V3`
(cartabón). Las preguntas 6 y 8 siguen siendo del operador; el PDF de
Productor con un invisible sigue sin emitirse, así que el blanco del PDF es
hipótesis.

## Cargos y precio del conjunto

Observado el 26/12/2026 en la 0017 ([ensayo T11](ENSAYO-T10-PRODUCTOR-0017.md) §9).

- **Cargos:** son de cada elemento. Seleccionarlo → lápiz → `Cargos Adic.`. `Det.Grupo` y
  `Det. Estructura` no tienen esa pestaña, y no se ha visto un total del conjunto.
  `Actualizar todos los elementos` no los copia; copiar la línea del presupuesto sí.
- **Dónde salen:** no en la descripción ni en el impreso `Con Dibujos`; sí como líneas del despiece
  en `Det.Grupo` → `Det. Estructura`. En los sueltos, también (ensayo T10, B2 a B7).
- **En Aluminior (26/12/2026):** en ventanas y conjuntos, cada cargo es una fila del despiece de su
  elemento (`Cargo Adic.`, con acabado e importe, sin coste) y entra en las hojas de producción. El
  precio no cambia. Si al cargo le falta un dato para cortarlo, producción avisa y lo deja fuera.
  Las persianas y mosquiteras sueltas no tienen despiece en Aluminior: sus cargos se ven al editar la línea.
- **Cambiar la estructura de un elemento:** no se puede. Se elimina («¿ Desea eliminar el Elemento
  seleccionado ?», que quita también la unión y los cargos) y se arrastra otro.
- **Elemento invisible con cargos:** vale 0 y suma sus cargos. Con una corredera, al aceptar sale
  «La Serie seleccionada no es de Tipo 'Abatible'. ¿Está seguro?».
- **Precio manual del grupo:** `Det.Grupo` → pestaña `Utilidades` → `Precio Manual` → `Grabar`
  (también `Descuento`). La rejilla del presupuesto no deja editar el precio. Avisa: «Atención: La
  modificación manual del importe total de una estructura o grupo supondrán diferencias en los
  importes reflejados en el cálculo de costes.».

## Texto de la línea y accesorios

Observado el 27/12/2026 en la 0017 (presupuesto 260516).

- La descripción escribe el nombre de ventas de la serie (`SERIE 400 EUR`, `S-350 EUR`), no el código.
- El compacto lleva detrás `; Accionamiento:` y el texto de la opción marcada: `Recogedor`, o con motor
  `MOTOR + PULSADOR (Termica 4,40m2) (Seguridad 1,70m2) ILMO 10/17` (0017, `260517`).
- Una línea nueva hereda de la anterior acabado, `Accesorios`, compacto y guías; cambiar `Acabado` no cambia
  `Accesorios`.
- Diseñador: el fijo (0) se arrastra desde el escaparate pasando por puntos intermedios, con esperas de 5 a 8 s.
- En la ficha de línea, `Accesorios` venía en `L`; en el diseñador, `Aca. Acc.` en `UNI`, y el `GRUPO` queda con
  acabado `UNI`. El importe coincidió con Aluminior en los dos casos.
- En la ficha de línea los códigos solo se confirman con `Tab`.

## Cobertura en Aluminior

| Botón / diálogo | Catálogo en Aluminior | Interacción en Aluminior |
|---|---|---|
| Escaparate de ventanas | Sí: 541 estructuras, 160 dibujables | Sí, con paginación y elección por código (09/11/2026); faltan familias no dibujables |
| Composición a la derecha / debajo | — | Sí: «+» lateral e inferior y botones de la barra (01/11/2026) |
| Mover una pieza colocada | — | Sí: arrastre con ajuste a anclajes y botón «Mover elemento», también el primero; deshacer y rehacer (DS2) |
| Elemento seleccionado | — | Sí: posición calculada, medidas (el ancho pasa al alto con la cuarta cifra o Intro; en el alto, Intro actualiza), compacto y guías, perfiles, vidrio y acabados propios (solo con varios elementos o excepción ya guardada), mover, convertir en hueco, eliminar. Desde el 24/12/2026 cada complemento se aplica o se quita en su fila |
| Perfiles (series) | Sí: 57 series | Desplegable de códigos filtrado por tipo; falta búsqueda con descripción |
| Vidrio | Sí: familia 050 | Búsqueda por código y descripción |
| Acabado | Sí: 18 acabados | Sí (18/11/2026, publicado `d407051`): `Acabado` y `Aca. Acc.` propios en `Elemento seleccionado` y en la unión, por defecto «Según línea»; se aplican con `Actualizar` o a modelos iguales. Cada origen se valora con su acabado y su `Acabado2`, y la descripción del `GRUPO` dice el color de cada elemento (la unión no entra en ella: Productor escribe su color solo en la fila hija, `Lin 406280` «… EN COLOR L. BLANCO», y ninguna de las 176 descripciones de `GRUPO` de la copia nombra la unión). Caso real: 260289, `PSU006` en `L` dentro de un mirador en `VS` (2 de 231 `GRUPO` de la copia mezclan acabados). Sin mezcla en la línea, todo hereda como antes. «Actualizar todas las uniones» hecho el 18/11. Pendiente: lupa y tonalidad (`*`) |
| Unión | Sí: artículos de unión | Parcial; sin «siguiente unión», tipo fija/variable ni escaparate |
| Insertar tapajuntas cerramientos | Sí: 24 tapajuntas (familia 102) | Sí (25/12/2026): pestaña `Tapajuntas` con modelo y cuatro lados; ver «Tapajuntas del conjunto» |
| Insertar compacto | Sí: 17 compactos y guías 051 | Parcial (09/11/2026): bloque en el panel, cajón dibujado y valoración con opciones predeterminadas; sin registro ni medidas manuales; guías valoradas y ventana estrechada por `DescuentoGuia`, contrastado al céntimo el 12/11/2026 |
| Mosquitera de ventana (`VAccesorios`, familia 101) | Sí | Sí, en `Elemento seleccionado` (23/12/2026, local): mide la ventana ya sin cajón y lleva su acabado, como en 30 de 30 líneas de presupuesto de la 0016. Pendiente comprobar en Productor el orden de su texto en la descripción |
| Cartabón / Diseño V3 y elemento invisible | — | Invisible sí, como «Convertir en hueco» (DS3, 07/11/2026). Diseño V3: botón `Diseño específico` en `Elemento seleccionado` con diálogo (travesaños y cotas, hojas 1/2/5/6 y parejas 8/9, vidrio por hueco, barrotillo `BI`, `Restablecer catálogo`) y generador (461/466 pares; 581 idénticos de 1.017 el 23/12/2026, ya con un lado superior inclinado, marco `PTA`, travesaño y hojas de puerta 43, 44, 58 y 26; un diseño que no reproduce el despiece de catálogo no se ofrece). Desde el 25/12/2026, también estructuras con travesaño a cota fija de catálogo (`3HO`) y travesaños horizontales dentro de una hoja (nodos `Tipo` 6 con material `H` y `Tipo` 4), publicado y visto en producción. Contraste local del 14/11/2026: casos 1 a 4 y 6 a 9 del 260508 al céntimo; el caso 10, al guardar, cobra `449,30 €` y no los `460,24 €` que Productor dejó con la línea en 300. Faltan familias fuera de alcance (correderas, curvas, dos lados inclinados o inclinación en parte del ancho, marcos `3C`, `VEN` y `SOL`) y QA en el navegador publicado |

## Tapajuntas del conjunto

**Observado el 27/12/2026 en la 0017 (`260518`).** El botón abre la pestaña `Tapajuntas` con código,
acabado y `Actualizar`, sin casillas por lado. La descripción del `GRUPO` acaba con el nombre del
tapajuntas, sin «EN TODO EL CONJUNTO».

**Explicado por los datos (25/12/2026).** `VCerramientos` guarda
`CodTapajuntas` y `TapajuntasSup/Inf/Izq/Der` con `Ancho` y `Alto` exteriores del conjunto. Es una
línea más del `GRUPO`, con su precio aparte y sin descontar medida a los elementos (260653:
`GMT002` 1360 × 2065, 17,87 €).

- Cortes: siguen el contorno exterior. El margen de la plantilla (`A+2*30`, `L+CAJ+2*30`) se suma
  en cada esquina saliente y se resta en la entrante. Escuadras, una por esquina (6 en una L).
- Metros sin redondear a centímetros (0,5755 m en 260653; 2,265 m en 801).
- Contrastado en 801, 830, 959 y 260653. En este último Productor corta 20 mm menos los dos tramos
  del escalón (la separación de su dibujo); Aluminior usa la medida real: +0,09 €.
- **Sin explicar:** 823 (`GMT001`, L de 1301 × 2100) lleva cuatro tramos de 2.160 y uno de 1.060.
  Precio leído el 25/12: `GM280` a 3,63 €/m, 4 × 7,84 + 3,85 = 35,21. Falta el motivo de los cortes.

En Aluminior: pestaña `Tapajuntas` de la barra del configurador; cada cambio se aplica al momento
y se deshace con `Deshacer`. Convive con el tapajuntas propio de una ventana. Sin acabado propio en
pantalla: toma el de la línea.

## Opc.Herraje: una sola rejilla

Observado el 27/12/2026 (0017, `C2` `GMC400`): el desplegable nombra el herraje («(GM) 400 EUR 2H»)
y la rejilla mezcla, por número, las opciones de ese herraje (1, 2, 12) y las de la serie (13, 15,
980). Categorías: `*** TODAS`, `ACC ACCESORIOS`, `CER CIERRES`. Aluminior hace lo mismo desde el
27/12/2026.

## Pendiente de explicar

Los puntos 1–5 los resolverá Sergio con su tío, que es quien usa Productor a
diario. Mientras tanto se avanza en todo lo demás y se pule después.
Registrado el 01/11/2026. July no estaba disponible en este equipo: pasar
esta lista a July como pendientes desde el equipo donde está instalado.

1. `Insertar tapajuntas cerramientos` (botón 4): su efecto sale de los datos; visto en pantalla el 27/12/2026.
   Falta cuándo se habilita y cómo cortó el conjunto en L del documento 823.
2. ~~Tipo de unión: qué cambia y qué icono es cada uno.~~ Resuelto el 26/12/2026 (ver «Unión»).
3. Registro de persiana frente a compacto y su `Cajón` de 300 mm.
4. ~~Lupa de perfiles: si filtra las series por tipo de estructura.~~
   Resuelta el 01/11/2026: sí filtra.
5. ~~Guías de persiana: otra guía, otra altura, `DescuentoGuia` y los 5 minutos.~~
   Resuelta el 12/11/2026 (ver «Contraste del 12/11/2026»). Queda la fila de
   varias piezas con guías (lectura del 970) y el caso sin descontar el cajón.
6. ~~Elemento invisible: qué se selecciona.~~ Resuelto el 26/12/2026: basta `Marco Normal` en el
   árbol de `Diseño V3` y el cuadrado blanco.
7. Elemento invisible: resuelta el 02/11/2026 salvo el dibujo en el PDF
   emitido. Precio 0, sin despiece, cuenta en el ancho y en las uniones,
   aparece en la descripción y en el diseñador es un hueco en blanco.
8. Elemento invisible: si los 400 × 400 son la medida real de la viga o pared.
9. Pestañas `Módulo`, `Propiedades del Cerramiento` y `Tapajuntas`.
10. Iconos de la derecha de `Elemento seleccionado` (además del cartabón y el
    lápiz) y el rótulo `HUECO`.

## Instalación de Productor

Productor está instalado en `C:\Productor\Aluminio` (ejecutables,
`AluSeries.mdb`, `ConfigDis.mdb`, carpeta `BMP`, CSV de configuración). Solo
se consulta en lectura y sobre copias. Las reglas de
[AGENTS.md](../../AGENTS.md) sobre análisis del sistema original siguen
aplicando. Los datos de empresa están en sus carpetas `EMP00xx`; se observa y
prueba en la 0017.
