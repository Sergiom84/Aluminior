# Pruebas cruzadas: Claude en Productor, Codex en Aluminior

Procedimiento para seguir buscando fallos. Las reglas de fondo están en el
[método de comprobación](METODO-COMPROBACION-GENERACION.md); el estado, en
[ESTADO-ACTUAL](../ESTADO-ACTUAL.md). El documento compartido está en Drive
(«Aluminior frente a Productor. Pruebas cruzadas»); el repositorio es público y
no lleva el enlace.

## Reparto

| Quién | Dónde | Qué hace |
|---|---|---|
| Claude | Productor, solo empresa 0017, y el código | Escribe las entradas, genera los casos, compara, corrige |
| Codex | `https://aluminior.onrender.com/dashboard/presupuestos` | Genera los mismos casos y anota lo que ve |
| Sergio | | Lleva el turno de uno a otro y decide publicar, tarifas y dudas |

## Una ronda

1. **Claude** escribe en el documento «RONDA N. ENTRADAS»: de cuatro a seis casos,
   cada uno con estructura, medidas, serie, vidrio, acabado, `Accesorios`,
   compacto, guías y todo lo que no deba quedar por defecto. Sin importes.
2. **Codex** crea un presupuesto nuevo «PRUEBA CODEX RN», sin cliente, una línea
   por caso, y anota «RONDA N. RESULTADOS DE CODEX»: base de línea, descripción
   completa, avisos y lo que la pantalla ponga por defecto.
3. **Claude** genera los casos en la 0017 sin mirar antes los resultados para
   ajustar las entradas, compara base y descripción, y atribuye cada diferencia:
   regla, tarifa o datos, entrada distinta, o redondeo.
4. Cada regla se corrige con una prueba que falla antes. Se anota
   «RONDA N. PRODUCTOR Y COMPARACIÓN» y se actualiza ESTADO-ACTUAL.
5. Publicar solo con permiso de Sergio. Después, Codex repite en producción los
   casos corregidos en líneas nuevas.

Fijar siempre `Accesorios` en las entradas: los dos programas lo heredan de la
línea anterior (Aluminior desde el 28/12), y el orden de los casos cambiaría el
precio (causa del Q6 de la ronda 2).

## Límites

- Productor: solo la 0017. Nunca la 0016, ni grabar en Configuración, ni
  Utilidades que escriban.
- No editar ni borrar presupuestos existentes para que cuadren. Las líneas
  guardadas no cambian al publicar: comprobar siempre con líneas nuevas.
- Sin datos de clientes ni contraseñas en el documento ni en el repositorio.
- No cambiar precios en producción sin decisión de Sergio.

## Ronda 4, comparada el 27/12/2026

Sergio pide casos cuanto más raros mejor. Las entradas están en el documento
compartido: medidas extremas y miniatura, conjunto en L con tapajuntas, dos
acabados en un conjunto, tres elementos con compacto, travesaño a mano,
decimales con horas, edición de una línea, artículo suelto, descuento, PDF y
copia. Resultado en [ESTADO-ACTUAL](../ESTADO-ACTUAL.md); quedan T3, T5 y la
línea duplicada de T8. Las tarifas de `COM009` y `PSM001` a `PSM003` de la 0017
son anteriores a las de la empresa activa, que son las de producción: esa
diferencia no es un fallo.

## Mensajes para copiar

A Claude, para empezar:

> Ronda N de pruebas cruzadas. Lee docs/paridad/PRUEBAS-CRUZADAS.md y la primera
> entrada de docs/ESTADO-ACTUAL.md, y escribe las entradas en el documento
> compartido. No publiques sin mi permiso.

A Codex:

> Ronda N de pruebas cruzadas. En el documento compartido lee «RONDA N.
> ENTRADAS». Genera los casos en https://aluminior.onrender.com/dashboard/presupuestos
> en un presupuesto nuevo «PRUEBA CODEX RN», sin cliente, y anota debajo, en
> «RONDA N. RESULTADOS DE CODEX», base de línea, descripción completa, avisos y
> valores por defecto de cada caso. No corrijas código ni edites otros
> presupuestos.

A Claude, cuando Codex termine:

> Codex ha anotado los resultados de la ronda N. Genera los casos en Productor
> (solo la 0017), compara y corrige cada regla con una prueba que falle antes.
> No publiques sin mi permiso.

## Si algo publicado está mal

A Claude, con el dato observado:

> En producción, presupuesto X, línea Y: sale A y en Productor sale B.
> Reprodúcelo, corrígelo con una prueba que falle antes y enséñame la diferencia
> antes de publicar.

Para retirar una publicación entera: revertir su fusión con
`git revert -m 1 <commit de la fusión>` y subirlo a `main`; Render vuelve a
desplegar. La ronda 2 es la fusión `03959c3` (PR #10) y la ronda 3 la `e54d4f0` (PR #11).
