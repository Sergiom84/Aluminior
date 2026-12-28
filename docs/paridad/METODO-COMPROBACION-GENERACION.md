# Cómo comprobar que Aluminior genera bien por sí solo

27/12/2026. Instrucciones para cualquier agente o persona que vaya a revisar la generación de presupuestos.

## La pregunta

Que un presupuesto cuadre **después** de corregirlo no demuestra que el programa sepa hacerlo. Solo cuenta lo que
sale **a la primera**, con lo que el operador teclearía y sin mirar el despiece de Productor.

## Las tres cosas que hay que medir, por separado

| Nivel | Pregunta | Cómo se mide | Situación |
|---|---|---|---|
| A. Cálculo | Con las mismas elecciones, ¿sale el mismo precio? | Banco histórico (abajo) | Medido; cubre solo una parte de las líneas |
| B. Propuesta | Partiendo de modelo, medidas, serie, vidrio y acabado, ¿Aluminior elige lo mismo que Productor? | Banco de propuestas (por construir) | **No medido**. Aquí estaban los dos fallos del 27/12 |
| C. Cobertura | ¿Se puede expresar en Aluminior lo que Productor permite? | Exclusiones del banco y capturas del operador | Parcial |

Un porcentaje del nivel A no dice nada del B: el banco entrega a Aluminior el compacto, las opciones de herraje, las
cotas y los accesorios que quedaron guardados en Productor.

## Medición del 27/12/2026 (nivel A)

Código publicado (`f32d8d7`), `Anterior.mdb` de EMP0016 del 14/12, carpeta local
`export_datos/banco-contraste-20261227`.

| Conjunto | Líneas | Al céntimo | A menos del 1 % | Más del 1 % | Sin valorar |
|---|---:|---:|---:|---:|---:|
| Comprobables | 876 | 758 (86,5 %) | 76 | 12 | 30 |
| De ellas, 2026 | 849 | 758 (89,3 %) | 50 | 11 | 30 |

El universo son 1.580 líneas de estructura o conjunto; **704 (45 %) no se pueden comprobar**: entradas incompletas
410, diseño específico 311, precio manual 95 (los motivos se solapan). No cuentan como acierto ni como fallo.
El universo es mayor que el del 20/10 (otra copia y otro catálogo): no comparar los porcentajes como evolución.

## A. Banco histórico (tras cada cambio de cálculo)

`scripts/banco-contraste.ts`: `extraer`, `catalogo`, `preparar` y `medir`, sobre una copia de `Anterior.mdb` y
PostgreSQL local. Contrato y límites: [banco de contraste](BANCO-CONTRASTE-2026-10-03.md).

- Usar extracción y catálogo de la **misma** copia; una carpeta antigua deja de servir cuando el cargador pide tablas nuevas.
- `medir` solo admite la base `aluminior_real_test`: apartar la de trabajo (`alter database ... rename`) y restituirla.
- Guardar cada medición en una carpeta propia de `export_datos/`. No sobrescribir la anterior.
- Regla: ningún cambio de cálculo se da por bueno si baja una línea que antes coincidía.

## B. Banco de propuestas (lo que falta)

1. Para cada línea histórica, dar a Aluminior **solo** la entrada mínima: modelo, ancho, alto, serie, vidrio, acabado
   y, en conjuntos, la posición de las piezas.
2. Comparar lo que propone con lo que Productor guardó, campo a campo: cajón, guías, opciones de herraje, acabado de
   accesorios, tipo y largo de unión, cotas, cargos, variante de acristalamiento, mosquitera y tapajuntas.
3. Resultado por campo, no por precio: «cajón: propone lo mismo en N de M».
4. Cada campo que discrepa se clasifica: regla de Productor que falta, elección del operador (varía entre líneas
   iguales) o dato de configuración. Solo la primera es un fallo.

No requiere abrir Productor: las elecciones están en la base. Sin construir; antes va la ronda 2 cruzada.

## C. Exprimir Productor cuando la base no basta

Orden, del más barato al más caro. No pasar al siguiente si el anterior contesta.

1. **Tablas de la copia** (`Estructuras*`, `Conjuntos*`, `ConfigSeries*`, `ConjuntosAsoc`): casi toda regla es un dato.
   Buscar la columna antes de suponer una fórmula.
2. **Histórico**: agrupar líneas con la misma entrada mínima. Si el valor es siempre el mismo, es una propuesta
   automática; si varía, lo elige el operador.
3. **Manual CHM y capturas.**
4. **Ensayo en la empresa 0017**, nunca en la 0016. Sin guardar en Configuración.
   - Una entrada base y **una sola variable** por ensayo.
   - Antes de tocar nada, anotar todo lo que Productor trae marcado al insertar (en todas las pestañas).
   - Para un umbral, probar el valor, el anterior y el siguiente (1600 y 1601).
   - Cambiar las medidas **después** de elegir complementos y ver qué se recalcula solo.
   - Repetir en orden inverso: el resultado no debe depender del orden.
   - Anotar en la [guía del diseñador](GUIA-DISENADOR-PRODUCTOR.md) con fecha y empresa.
5. Descompilar no hace falta para lo anterior y no se toca ninguna protección.

## El examen: presupuestos que nadie ha visto

Es la única prueba de que el programa «sabe».

1. El operador entrega presupuestos nuevos de Productor. El agente que va a arreglar no los ha visto.
2. Quien los da de alta usa solo lo que el operador tendría: modelo, medidas, serie, vidrio, acabado, complementos y
   horas. Sin despiece, sin Excel, sin PDF de coste.
3. Se anota el resultado de la **primera** generación: cuántas líneas salen al céntimo y cuáles no.
4. No se edita la ficha para cuadrarla. Sin PVP manual ni cargos inventados.
5. Cada diferencia se atribuye a una causa: regla de cálculo, propuesta, cobertura, tarifa, o dato que no estaba en
   la entrada.
6. Se corrige la **regla**, con una prueba que falle antes. Nunca el documento.
7. Un presupuesto ya usado para corregir pasa al banco y deja de servir de examen. La siguiente ronda usa otros.

La cifra que importa es la de la primera pasada de cada ronda. Si sube ronda tras ronda, el programa aprende; si
cada ronda nueva trae el mismo número de fallos, se están arreglando casos sueltos.

## Lo que no es un fallo

- El texto impreso puede omitir «mate» o «argón» del vidrio.
- Las horas de fabricación a mano las teclea el operador; el PDF no las imprime.
- «Cuchillo» son fijos con forma inclinada.
- Una pilastra dibujada a mano (diseño específico) puede no figurar en el texto.
- Productor puede anunciar una mosquitera en el texto y no cobrarla.
- `COM009` tiene tarifa nueva desde el 17/12, y `PSM001` a `PSM003` desde el 16/12. La 0017 conserva las anteriores.
- La junta `V1000` es el marcador «sin junquillos».

Decidido por Sergio el 27/12, no tocar sin que lo pida: en el cruce de los 37, `Nombre5`, `Nombre13`, `Nombre19`,
`Nombre17` y `Nombre3`.
