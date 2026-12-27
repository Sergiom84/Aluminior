# Relevo: fallos de la prueba de generación (27/12/2026)

**Los tres puntos están hechos en local (rama `fix/fallos-generacion-27-12`): no repetirlos.** Queda publicar, con la
autorización y el orden de la primera entrada de [ESTADO-ACTUAL.md](ESTADO-ACTUAL.md). Lo que sigue es el encargo original.

Encargo: corregir lo que salió al dar de alta cinco presupuestos en producción solo con los datos del operador.
Resumen y cifras: primera entrada de [ESTADO-ACTUAL.md](ESTADO-ACTUAL.md).

## Antes de tocar nada

1. Leer `AGENTS.md`, `docs/CONTEXTO-OPERATIVO.md` y, para lo del diseñador,
   `docs/paridad/GUIA-DISENADOR-PRODUCTOR.md`.
2. `git status`: `docs/ESTADO-ACTUAL.md`, `docs/INDICE-DOCUMENTACION.md` y este archivo están sin commit. No perderlos.
3. Producción (`https://aluminior.onrender.com`) se despliega desde `main`. No publicar sin autorización de Sergio.
   En producción, leer libremente; escribir solo desde la app, como el operador, y decirlo en el informe.
4. Productor, solo la empresa 0017. La 0016 es el ejercicio real.

## Fallo 1. El cajón de la persiana no se recalcula (confirmado)

**Reproducirlo** (no hace falta guardar):

1. En un presupuesto, añadir una `1O`. Nace de 800 x 1200.
2. Sin pulsar `Actualizar elemento`, elegir el compacto `COM009` (propone cajón 155, correcto para 1200).
3. Escribir 760 de ancho y 1735 de alto, y pulsar `Actualizar elemento`.
4. El cajón queda en **155**. Debe ser **185** (155 hasta 1600 mm; 185 por encima).

Escribiendo primero las medidas y eligiendo después el compacto sale 185: ese camino ya funciona.

**Causa**, todo en `packages/web/app/dashboard/presupuestos/[id]/_components/` salvo lo indicado:

- `disenador/complementos-elemento.tsx`: al elegir, `compactoAlElegir(codigo, altoColumnaMm, previo)` propone el cajón
  con el alto que haya en ese momento (`disenador/panel-elemento.tsx` suma el alto del borrador si ya está escrito).
- `use-borradores-cerramiento.ts`, `aplicarBorrador`: llama a `ajustarCajonesColumna(..., destinos)` excluyendo los
  elementos cuyo borrador trae `compacto`, como si el cajón se hubiera elegido a mano.
- `packages/core/src/estructuras/columna-compacto.ts`: `ajustarCajonesColumna`; las tallas, en `opciones-compacto.ts`.

**Qué tiene que cumplir el arreglo:** el cajón propuesto sigue al alto en cualquier orden; el elegido en el
desplegable `Cajón (mm)` se respeta. Ojo: comparar solo con el valor por defecto no basta, porque alguien puede
elegir 155 a mano y cambiar después el alto.

**Pruebas** (primero en rojo), en `use-borradores-cerramiento.test.ts`:

- compacto y después alto 1735, aplicados juntos: 185;
- alto y después compacto: 185;
- cajón 200 elegido a mano y alto nuevo: 200;
- cajón 155 elegido a mano y alto 1735: 155;
- `Actualizar a todos` (`aplicarElementoATodos`) con el mismo borrador: el cajón correcto en cada elemento.

**Comprobar después:**

- En pantalla, los pasos de reproducción.
- `260088` («PRUEBA CIEGA 2»), línea `1O`: tiene el fallo guardado (ventana de 1580 en vez de 1550, cremona `GM5336`
  en vez de `GM5335`, 15 cerraderos `GM5347` en vez de 14). La `260069` es la referencia buena.
- Con una consulta de solo lectura, si hay otras líneas guardadas con cajón 155 y alto de columna mayor de 1600.
  No corregirlas sin preguntar.

## Fallo 2. Largo propuesto de una unión (sin confirmar)

En `260090`, al añadir el fijo derecho (400 x 1660) junto a la corredera (1120 x 1360, con un fijo de 300 debajo),
la unión propuso **1360**. La unión izquierda propuso 1660, y el presupuesto de Productor tiene 1660 en las dos.
Se corrigió a mano.

- `packages/core/src/estructuras/composicion-cerramiento.ts` toma `padre.altoMm` (o `anchoMm`): solo la pieza a la
  que se ancla, no el bloque.
- `medidas-uniones.ts` recalcula el largo desde la geometría cuando `repartoUniones` es `PIEZAS`. Puede que el valor
  de la pantalla no afecte al precio. **Comprobarlo antes de darle prioridad.**
- La guía dice que Productor propone «la del lado común», y aquí caben las dos lecturas. **Observar en la 0017**
  qué largo propone con ese mismo montaje antes de cambiar código. Si propone 1360, no es un fallo.

## Mejora 3. El desplegable de serie solo muestra códigos

`GMA350`, `GMA50`... sin nombre (`campos-alta.tsx`, `editar-cerramiento.tsx`, `editor-linea/pestana-estructura.tsx`,
`disenador/materiales-elemento.tsx`). El operador conoce las series por su nombre. No está contrastado qué muestra
Productor: mirarlo y ver si la base tiene el nombre antes de proponer nada a Sergio.

## No son fallos: no «corregirlos»

- **Vidrio:** el texto impreso omite «mate» o «argón» y el presupuesto de Productor sí los lleva.
- **Horas de fabricación** (`Nombre10`: 4, 4 y 6 h; `Nombre29`: 20 h): las teclea el operador; el PDF no las imprime.
- **«Cuchillo»** (`Nombre10`): fijos con forma inclinada. La app la tiene (`260080`); no se puso en la prueba.
- **Pilastra del fijo inferior** (`Nombre29`): diseño específico que no figura en el texto.
- **Mosquitera** (`Nombre29`): el texto la anuncia y Productor no la cobra.
- **Tarifa nueva de `COM009`:** conocida.
- **Aviso de la junta `V1000`:** previsto. Es el marcador «sin junquillos» y Productor tampoco la cobra.

## Ya decidido el 27/12: no tocar salvo que Sergio lo pida

Del cruce de los 37: `Nombre5` y `Nombre13` (sentido de apertura), `Nombre19` (0,5 m de barrotillo), `Nombre17`
(forma inclinada) y `Nombre3` (puerta `1OP1FL` montada de otra forma). De ese último, lo único que es de la app es
que avisa de que el tipo de hoja `t1HOIP` no está contrastado.

## Cierre

`npm run test`, `npm run typecheck` y `npm run check:architecture`. Actualizar `ESTADO-ACTUAL.md`, retirar este
relevo cuando no quede nada abierto y preguntar antes de publicar. Los presupuestos `260087`-`260091` son de prueba;
borrarlos solo si Sergio lo dice.
