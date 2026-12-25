# Qué buscar en Productor: los 6 presupuestos que no cuadran

Escrito el 25/12/2026 para el portátil del titular, que tiene Productor y **no tiene July**: todo lo necesario está en este fichero. Importes en euros, sin IVA. Este repositorio es público: **no añadir nombres, direcciones ni otros datos de clientes.**

Para empezar allí, decirle al agente: «Lee `docs/paridad/CONTRASTE-PRODUCTOR-6-PRESUPUESTOS-2026-12-25.md` y haz lo que dice».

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

- Documento **823**: cómo salen los 35,21 € del tapajuntas `GMT001` en L de 1301×2100 ([guía del diseñador](GUIA-DISENADOR-PRODUCTOR.md)).
- `Nombre25` (260648): si `GM80X40` por metro lleva `PVPManualSN`.
- Comisión sumada en un documento ya valorado: cómo la trata Productor al editarla.
- En la app, sin Productor: el 25/12 se publicó que `Cdad.`, `Ubicación` y horas no pasen a la línea siguiente. Falta verlo en pantalla: en un presupuesto de prueba propio, aceptar una línea con `Cdad.` 2 y horas y comprobar que vuelven a 1 y 0.

## Anotar el resultado

| Ficha | ¿Precio manual? | Cotas o dato leído | Acción hecha en la app | Base final |
|---|---|---|---|---|
| Nombre32 | | | | |
| Nombre20 | | | | |
| Nombre3 | | | | |
| Nombre14 | | | | |
| Nombre15 | | | | |
| Nombre17 | | | | |

Rellenar aquí, `commit` y `push`. Si ese equipo no puede hacer `push`, Sergio se lleva este fichero relleno. Las 7 fichas `PRUEBA CLAUDE …` de la app no se borran sin preguntar.
