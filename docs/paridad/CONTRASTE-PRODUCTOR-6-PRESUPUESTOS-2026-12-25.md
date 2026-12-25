# Los 6 presupuestos que no cuadraban: causa hallada

**Observación hecha el 25/12/2026 en el portátil del titular; no repetirla.** Las seis diferencias
están explicadas. Se leyó la base de la copia de seguridad que hizo Productor ese día (sin abrir ni
copiar la 0016 activa) y se valoró con el motor de la app contra producción, en solo lectura.
Después, el mismo día, se cargó la tarifa y se corrigieron las fichas que se podía («Estado de las
fichas»). Lo que manda es «Resultado»; las secciones 0 a 6 son
el planteamiento previo y se conservan como antecedente.

## Resultado

| Ficha | Causa | Dato leído en Productor | Para que cuadre en la app | ¿Se puede ya? |
|---|---|---|---|---|
| Nombre32 · 260067 | PVP manual | `C4` a 2.350,00 | PVP manual 2.350,00 | Sí |
| Nombre20 · 260086 | PVP manual en las 4 líneas; el resto es tarifa `COM009` | 535,52 · 593,01 (×3) · 411,10 · 255,30 | Esos cuatro PVP manuales | Sí |
| Nombre3 · 260079 | Tarifa de `PSM001` atrasada en la app y cargo `VARIOS` | `PSM001` `L` a 72,37 €/m² (la app, 56,76); cargos por unidad 60, 60 y 110 | Tarifa nueva y cargo 60 (1030×1250), 60 (1500×1400) y 110 (1250×1150) | Sí |
| Nombre14 · 260074 | Diseño específico de la `3HO` | Travesaño a 750 desde la izquierda (catálogo, 600); resto en dos hojas iguales | Misma cota en `Diseño específico` | Código hecho, sin publicar |
| Nombre15 · 260068 | Travesaño dentro de la hoja | Horizontal a 300 desde abajo (`GM303`), dos vidrios, hoja tipo 58 | Mismo travesaño en la hoja | Código hecho, sin publicar |
| Nombre17 · 260081 | PVP manual | `1PFS` a 1.138,28 | PVP manual 1.138,28 (el 15 % es de cabecera) | Sí |

Comprobaciones:

- **Nombre3:** 1,29 × 72,37 + 60 = 153,36; 2,10 × 72,37 + 60 = 211,98; 1,44 × 72,37 + 110 = 214,21.
  Los 19,51 de la `1O` son su mosquitera: 1,25 m² × (72,37 − 56,76). El 0,23 del conjunto no se miró.
- **Nombre14:** con ese diseño (travesaño de clase `P`) el motor da 900,19 en la ventana, igual que
  Productor. Con clase `V` daría 892,68: cambia la pilastra.
- **Nombre15:** los 83,21 son vidrio 60,46, `GM303` 4,25, `GM3601` 2,84, junquillo y juntas 5,66 y
  20 minutos de taller 10,00. El resto del despiece es igual.
- **Nombre20:** no hay regla del 20 %: son precios tecleados.
- **Nombre17:** además lleva techo inclinado (`TipoCurva` 8, `Hd` 50 en 1000 de ancho) y `FS` 200; la
  ficha de la app tiene `FS` 190 y sin inclinar. `GM4727` y `GM4024` en `VS` se cobran al precio
  `UNI` (20,80 y 27,34) en los dos programas: no se deja nada sin cobrar; en la app solo falta el coste.

### Tarifa: 74 precios atrasados en producción

**Cargados el 25/12 en una sola transacción**, marcados como precio de usuario. La comparación posterior
da 0 PVP y 0 costes distintos. Vuelta atrás: `copia-previa-produccion.json`, junto a la lista.

Comparadas todas las filas de `ArticulosPVP` (83.367 en común): solo difieren 74, cambiadas en
Productor el 16/12 entre las 18:36 y las 18:42. Los 27.817 costes coinciden.

| Artículo | Filas | Tarifa 1, acabado `L` |
|---|---|---|
| `COM009` | 20 (todas menos `L` tarifa 1, ya puesta) | 92,48 |
| `PSM001` | 18 | 56,76 → 72,37 |
| `PSM002` | 18 | 42,36 → 54,01 |
| `PSM003` | 18 | 47,76 → 60,89 |

En Productor hay además un `CAC` `UNI` a 0,01 que la app no tiene (no cargado). Lista completa, privada, en
`output/tarifa-20261225/` del portátil del titular. Los presupuestos con mosquitera, o con persiana
`COM009` en un acabado distinto de `L`, guardados antes de la carga conservan el precio bajo.

### Estado de las fichas en producción (25/12, noche)

Base imponible, sin IVA. Corregidas desde la pantalla, como lo haría el operador.

| Ficha | Antes | Ahora | Productor | Queda |
|---|---|---|---|---|
| Nombre32 · 260067 | — | 2.350,00 | 2.350,00 | Igual |
| Nombre17 · 260081 | — | 967,54 | 967,54 | Igual (`FS` 200; sigue sin inclinar) |
| Nombre20 · 260086 | — | 10.059,17 | 9.993,20 | 65,97, tarifa `COM009` nueva en una línea sin PVP manual; no se fuerza |
| Nombre3 · 260079 | 6.864,73 | 6.884,24 | 7.269,55 | 385,54 de las tres `PSM001` sueltas (volver a crearlas con su cargo); entonces sobrarán 0,23, del conjunto |
| Nombre14 · 260074 | 10.822,34 | sin tocar | 10.632,78 | 6,24 de la `3HO` (tras publicar) y 183,32 de tarifa `COM009` (no se corrigen) |
| Nombre15 · 260068 | 1.005,61 | sin tocar | 1.088,83 | 83,22 del travesaño de la hoja (tras publicar) |

### Código: los dos diseños que faltaban

- **`3HO` y demás con `TipoCota = 2`:** la cota del catálogo se dibuja y se siembra como `Cota
  Fija`; ninguna cota de la línea la mueve. Las líneas guardadas con `sinDibujo` siguen siendo
  válidas y pierden la marca al darles diseño. Con la cota en 750 la línea de Nombre14 baja 6,24.
- **Travesaño dentro de una hoja:** `Diseño específico` parte el cristal de una hoja con travesaños
  horizontales, a cota fija o equidistantes; cada cristal admite su vidrio y su barrotillo. Con 300
  desde abajo la línea de Nombre15 sube vidrio 60,46, `GM303` 4,25, `GM3601` 2,84, junquillo y juntas
  5,66 y 20 minutos de taller: 83,21, lo mismo que Productor.
- **Regla, leída de `1PZ` y de los documentos 520455, 466833, 546249, 276323, 438521, 451568 y 276324:**
  una pieza `17`/`18` (`TH`, grupo `THP`) por travesaño, del ancho de la hoja; los cristales miden sobre
  el perfil vertical de la hoja; sin mano de obra de hueco. Fuera de alcance por falta de evidencia:
  travesaños verticales en la hoja, cota variable, varios niveles y los de clase `57` (`1PFLZ`, `1PZR`).

### Pendiente

1. Publicar el código y, desde la app: Nombre14, `Diseño específico` con el travesaño a 750;
   Nombre15, travesaño en la hoja a 300 desde abajo. Comprobar las bases de la tabla.
2. Nombre3: volver a crear las tres `PSM001` y borrar las antiguas (borrado definitivo: con permiso).

# Antecedente: qué se buscaba

Escrito el 25/12/2026 para el portátil del titular, que tiene Productor y **no tiene July**: todo lo necesario está en este fichero. Importes en euros, sin IVA. Este repositorio es público: **no añadir nombres, direcciones ni otros datos de clientes.**

Esta parte ya está ejecutada; no volver a seguirla.

Origen de las cifras de Productor: `Presupuestos 2026 - datos y costes.xlsx` (hojas `Elementos` y `Despiece`, generado el 24/12 de una copia de la 0016). Cifras de la app: base publicada el 25/12.

## 0. Antes de empezar

1. `git pull` y `npm install` en `Aluminior`. No hace falta el `.env` para consultar Productor; la app es `https://aluminior.onrender.com` y la sesión la inicia Sergio.
2. **Leer una copia, no abrir la empresa.** La 0016 es la activa: con Productor cerrado, copiar `EMP0016\aluminio.mdb` a una carpeta temporal y consultar solo la copia. No versionarla.
3. Comprobar en la copia que están los documentos del `260641` al `260670` (primera consulta de abajo).
4. El agente no maneja Productor sobre la 0016. Si algo solo se ve en pantalla, lo abre Sergio, manda captura y sale **sin guardar**.

### Ayudante de consulta

Guardar como `q.ps1` en la carpeta temporal:

```powershell
param([string]$mdb,[string]$sql)
$driver = if ([Environment]::Is64BitProcess) { 'Microsoft Access Driver (*.mdb, *.accdb)' } else { 'Microsoft Access Driver (*.mdb)' }
$c = New-Object System.Data.Odbc.OdbcConnection("Driver={$driver};Dbq=$mdb;ReadOnly=1;"); $c.Open()
$cmd = $c.CreateCommand(); $cmd.CommandText = $sql
$r = $cmd.ExecuteReader()
while ($r.Read()) { $o = @(); for ($i = 0; $i -lt $r.FieldCount; $i++) { $o += "{0}={1}" -f $r.GetName($i), $r.GetValue($i) }; $o -join ' | ' }
$c.Close()
```

Llamarlo con `-File` desde Windows PowerShell de 64 bits:

```powershell
C:\Windows\System32\WindowsPowerShell\v1.0\powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\q.ps1 .\copia.mdb "SELECT TOP 1 * FROM VPresupuestos"
```

Si dice que no encuentra el controlador, usar el de 32 bits, que viene con Windows: la misma orden con `SysWOW64` en lugar de `System32`.

### Consultas de partida

```sql
SELECT Id, Numero, Fecha FROM VPresupuestos WHERE Numero LIKE '2606%'
```

```sql
SELECT nLinea, GrupoSN, nGrupo, Articulo, Acabado, Cdad, Ancho, Largo, Precio, PVPManualSN, RespetarPrecioSN, PrecioVentaOriginal FROM VPresupuestosLin WHERE nDoc = <Id>
```

Las líneas hijas del despiece llevan `nEstr` = `nLinea` de su elemento. `VDatosLinEstr` (`nVDoc`, `nVLinea`) da serie, vidrio, `HorasColoc` y `DisEspecificoSN`. Si una columna no existe, el error es «Pocos parámetros»: listar con `SELECT TOP 1 *`. El «elemento» del Excel es el orden en el documento, no `nLinea`: localizar por artículo y medidas.

## 1. `Nombre32` · Productor 260641 · app 260067 · −1.171,34

Un elemento: `C4` 3050×2470, `GMC400` (sistema IDA). Productor **2.350,00**; app 1.178,66 (728,66 de ventana + 450 de colocación).

- **Ya demostrado:** el despiece de la app es igual al de Productor, pieza a pieza. No falta diseño.
- **Buscar:** `PVPManualSN` y `PrecioVentaOriginal` de esa línea.
- **Cierre:** si es manual, en la app `Editar` la línea y poner PVP manual 2.350,00.

## 2. `Nombre20` · Productor 260653 · app 260086 · +822,24

| Elemento | Medida | Serie | Cdad | Productor (ud) | App (ud) | Productor / app |
|---|---|---|---|---|---|---|
| `2O` | 985×1250 | `GMA55C16` | 1 | 535,52 | 667,38 | 0,802 |
| `2O` | 1390×1255 | `GMA55C16` | 3 | 593,01 | 739,99 | 0,801 |
| `1O` | 690×1245 | `GMA55C16` | 1 | 411,10 | 514,07 | 0,800 |
| `1O` | 585×1080 | `GMA350` | 1 | 255,30 | 335,80 | 0,760 |

- Esas cuatro líneas suman 756,27. El resto es 65,88 de tarifa `COM009` (conjunto 2380×2285) y 0,09 del tapajuntas.
- **Ya demostrado:** despiece igual pieza a pieza. Solo cambia el precio de venta, casi un 20 % menos. El Excel no muestra descuento en esas líneas.
- **Buscar:** `PVPManualSN`, `RespetarPrecioSN`, `PrecioVentaOriginal`; descuento de línea; si las líneas se copiaron de un presupuesto anterior (fecha o precios antiguos).
- **Cierre:** si son precios manuales o copiados, ponerlos como PVP manual. Si sale una regla del 20 %, anotarla antes de tocar el código.

## 3. `Nombre3` · Productor 260670 · app 260079 · −404,82

| Línea | Medida | Cdad | Productor (ud) | App (ud) | Diferencia total |
|---|---|---|---|---|---|
| `PSM001` | 1030×1250 | 2 | 153,36 | 73,22 | 160,28 |
| `PSM001` | 1500×1400 | 1 | 211,98 | 119,20 | 92,78 |
| `PSM001` | 1250×1150 | 1 | 214,21 | 81,73 | 132,48 |
| `1O` | 860×1580 | 1 | 912,07 | 892,56 | 19,51 |

El conjunto 3170×2465 va 0,23 al revés.

- **Ya demostrado:** el despiece de la `1O` es igual. Cada mosquitera suelta de Productor lleva además un componente `VARIOS` (coste 0,71 por unidad) que la app no tiene. Una auditoría anterior ya vio `PSM001` a 56,76 €/m² (mínimo 1,25) más `VARIOS`.
- **Buscar:** en el despiece de cada `PSM001`, la línea `VARIOS`: descripción y **precio de venta** (se esperan 80,14, 92,78 y 132,48 por unidad) y si es manual. En la `1O`, qué lleva los 19,51 (mirar la mosquitera integrada y si hay `VARIOS`).
- **Cierre:** PVP manual en las tres mosquiteras y en la `1O`.

## 4. `Nombre14` · Productor 260659 · app 260074 · +189,56

183,32 son tarifa `COM009` (no se corrigen). Quedan **6,24** en la `3HO` 2380×1135.

- **Ya demostrado:** el herraje de compás es distinto.
  - Productor: `GM5317` (brazo derecho 741-750), `GM5395` (brazo izquierdo 501-750), dos `GM5320` (pletina 501-750), `GM5307`.
  - App: `GM5318` (brazo derecho 751-1200), `GM5394` (brazo izquierdo 280-500), `GM5319` (pletina 280-500), `GM5321` (pletina 751-950), `GM5364`.
- **Hipótesis:** las dos hojas que abren miden en Productor entre 501 y 750, y en la app una sale ancha y otra estrecha.
- **Buscar:** en el diseño de esa `3HO`, el ancho de las tres hojas, cuáles abren y hacia qué mano.
- **Cierre:** `Diseño específico` en la app con esas cotas y comparar el herraje.

## 5. `Nombre15` · Productor 260658 · app 260068 · −83,22

`1P` 720×2070, `GMA350`, apertura exterior. Productor 1.088,83; app 1.005,61.

- **Ya demostrado:** a la app le falta una pilastra. Productor lleva `GM303` (pilastra de 27, 0,52 m), dos `GM3601` (taco) y **dos vidrios** (0,87 y 0,70 m²); la app, uno de 1,00 m². Mano de obra: Productor 1.285 min de taller (1.200 puestos a mano); la app 65 más 1.200.
- **Buscar:** altura de la pilastra desde abajo, qué es el hueco inferior (la descripción habla de zócalo para gatera) y la mano de apertura.
- **Cierre:** añadir el travesaño en `Diseño específico` a esa cota.

## 6. `Nombre17` · Productor 260656 · app 260081 · −284,28

`1PFS` 1000×2700, acabado `VS` (RAL 7022), descuento de cabecera del 15 %. Línea: Productor **1.138,28**; app 803,84. Las dos incluyen 5 h.

- **Ya demostrado:**
  - El fijo tiene **forma inclinada** (cuatro piezas `104 FORMA INCLINADA`), no curva, y lleva cuatro `GM1224` (escuadra de ángulo variable) que la app no pone.
  - Vidrios: Productor 1,39 y 0,70 m²; la app 1,80 y 0,70.
  - `GM4727` (bisagra) y `GM4024` (cremona) salen sin coste en la app: solo hay precio en `L` y `UNI`, no en `VS`.
- **Buscar:** las alturas de la forma inclinada (izquierda y derecha), `PVPManualSN` (en la base el coste guardado es 344,58 y el calculado 540,12), y con qué precio cobra Productor `GM4727` y `GM4024` en `VS`.
- **Cierre:** probablemente PVP manual. Aparte, en la app, comprobar si la venta está dejando sin cobrar esas dos piezas (no hace falta Productor).

## De paso, con la misma copia

- Documento **823** (`Id`; número 250647): leído. Son cuatro `GM280` de 2,16 m (7,84 cada uno) y uno de 1,06 m (3,85), a 3,63 €/m. El precio está claro; sigue sin saberse por qué cortó cuatro largos ([guía del diseñador](GUIA-DISENADOR-PRODUCTOR.md)).
- `Nombre25` (260648): sí, `GM80X40` lleva `PVPManualSN` (228,35 × 6). Cerrado: precio tecleado.
- Pendiente: comisión sumada en un documento ya valorado: cómo la trata Productor al editarla.
- En la app, sin Productor: el 25/12 se publicó que `Cdad.`, `Ubicación` y horas no pasen a la línea siguiente. Falta verlo en pantalla: en un presupuesto de prueba propio, aceptar una línea con `Cdad.` 2 y horas y comprobar que vuelven a 1 y 0.

## Anotar el resultado

Anotado arriba, en «Resultado». Las 7 fichas `PRUEBA CLAUDE …` de la app no se borran sin preguntar.
