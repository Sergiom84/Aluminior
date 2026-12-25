# Relevo a Codex — 23/12/2026

Encargo vigente. Objetivo de Sergio: que Aluminior genere los mismos presupuestos y facturas que Productor, comprobado al céntimo y desde la interfaz, como lo haría el titular.

## 1. Antes de tocar nada

1. Carpeta `C:\Users\laral\Documents\Aluminior`, rama `fix/diez-presupuestos-diciembre-2026` (sale de `main` en `e938e63`; sin publicar). Comprueba `git status --short --branch` y `git log --oneline -3`.
2. Lee `AGENTS.md`, la primera entrada de `docs/ESTADO-ACTUAL.md` y la línea 3 de `ROADMAP-PARIDAD-PRODUCTOR.md`. El detalle privado está en `export_datos/revision-231226/REVISION.md`: no se versiona ni se citan clientes.
3. `PROMPT-GR1-OTRO-AGENTE.md` está sin seguimiento y es antiguo: no lo sigas ni lo borres.

**Límites.** No publicar, desplegar ni tocar Supabase o Render sin que Sergio lo pida. Empresa `0016`: solo mirar; las pruebas en Productor, en la `0017`. No abrir el MDB activo: trabajar sobre copia. No inventar reglas: sin evidencia, se documenta como hipótesis. El PVP manual no cuenta como paridad del cálculo.

## 2. Ya hecho, no repetir

En el ensayo del 23/12 los presupuestos 260663–260672 tenían en local la misma base, IVA y total que Productor. Los resultados actuales y la segunda pasada están en la primera entrada de `docs/ESTADO-ACTUAL.md`. Siete por cálculo automático (260663, 260664, 260666, 260667, 260669, 260670 y 260672) y tres con PVP manual (260665, 260668 y 260671).

También están hechos: puertas en `Diseño específico`, PVP manual al editar, mosquitera de ventana, `Aca. Acc.` vacío, cotas `FI`/`FS`, descuento general, `COM017` por m², `VARIOS` con descripción y notas, y tubo superior `GMTUB60X60`.

## 3. Tareas, en orden

### T1. Ventanas `03V` con lados inclinados — HECHA en local, 23/12/2026
- **Resultado:** 547,00 € y 637,90 € por cálculo desde la interfaz; 581 pares idénticos de 1.017. Regla y límites en [EVIDENCIA-LADO-INCLINADO](paridad/EVIDENCIA-LADO-INCLINADO-2026-12-23.md). No repetir. Lo que sigue es el encargo original.
- **Problema:** las dos `03V` del 260663 (547,00 € y 637,90 €) solo cuadran con PVP manual. El diseñador no admite marcos inclinados.
- **Dónde:** `packages/core/src/despiece/diseno-propio/`, `packages/core/src/estructuras/diseno-propio/` y `[id]/_components/disenador/diseno-propio/` en la web de presupuestos.
- **Cómo:** demuestra primero la regla de cortes, ángulos y vidrio con los diseños reales y `scripts/contraste-diseno-propio.ts`.
- **Hecho cuando:** las dos líneas salen al céntimo sin PVP manual desde la interfaz, y el contraste conserva al menos 567 pares idénticos de 1.017. Si no hay regla demostrable, queda documentado.

### T2. Contrato de facturas con origen y anticipos — APROBADO por Sergio, 23/12/2026
- **Resultado:** [CONTRATO-FACTURAS](paridad/CONTRATO-FACTURAS-2026-12-23.md). Albarán como documento propio. Lo que sigue es el encargo original.
- **Problema:** Aluminior no tiene módulo de facturas.
- **Evidencia:** facturas 260224–260233. La 260232 descuenta 801,53 € con una línea `CAC` negativa, cobrados en la 260225; la 260233 guarda referencia de origen.
- **Hecho cuando:** hay un documento en `docs/paridad/` con flujo desde presupuesto o pedido, campos, numeración, relaciones, anticipos y casos de aceptación al céntimo, separando lo demostrado de las hipótesis, y una partición en entregas. Sin código ni migraciones hasta que Sergio lo apruebe.

### T3. Implementar facturas
- **F1 HECHA en local, 23/12/2026:** cinco facturas iguales a Productor desde la interfaz. Resultado, PVP manuales e hipótesis en el [apartado 10 del contrato](paridad/CONTRATO-FACTURAS-2026-12-23.md). No repetir.
- **Siguiente: F2**, cobros a cuenta sin factura y vencimiento; se acepta con la 260226. Presentar a Sergio el esquema antes de escribir la migración. Migración solo en las bases locales.
- Pruebas mínimas: albarán no facturable dos veces, altas simultáneas sin repetir ni saltar número, factura intacta si cambia el presupuesto o el cliente, y línea sin valorar que impide emitir.
- La T3 completa, hecha cuando las diez facturas 260224–260233 se reproducen en local desde la interfaz con la misma base, IVA y total.

### T4. Cuatro diferencias sin regla
| Documento | Automático | Productor | Pista |
|---|---:|---:|---|
| 260665, una línea `1O` | 744,97 € | 745,82 € | Medida del vidrio, 0,7344 m² |
| 260671 | 364,82 € | 364,80 € | Redondeo de `GM307` |
| 260668, cuatro líneas | | 0,01–0,04 € por línea | Cómo se aplica la comisión |
| 260384, `GRUPO` | 2.120,73 € | 2.113,10 € | Reparto del tubo vertical que toca tres piezas; contrato de facturas, apartado 10 |

**Actualización 24/12/2026:** el medio céntimo y la comisión (entre 99,99) ya están resueltos y aplicados en local; no repetirlos. Siguen sin regla el vidrio de la 260665 y el reparto de la 260384; falta repetir la 260671 con la regla nueva. Ver [desviaciones](paridad/DESVIACIONES-PRODUCTOR-2026-12-24.md).

Consulta antes `docs/paridad/CAUSAS-CERRADAS.md`. Una regla solo entra si explica otros documentos además del suyo y no empeora ninguno. Hecho cuando cada diferencia tiene regla demostrada o queda cerrada con su evidencia.

### T5. PDF frente al impreso de Productor
- Comparar los diez presupuestos: textos, orden, dibujos, medidas, precios, descuento, saltos de página y pie. Los importes del PDF del 260663 son correctos; el aspecto no se ha comparado.
- Resolver aquí tres dudas: orden del texto de la mosquitera en la descripción (hoy es hipótesis), alto que se imprime con compacto y descripción comercial de la serie.

### T6. Dibujos que faltan
- `3HO` y el tubo superior `GMTUB60X60` se valoran, pero no se dibujan.

### T7. Redibujar el 260672 desde la interfaz
- 25/12: montado, guardado y reabierto mediante Computer Use como `Nombre` (260002 local), grupo 2520 × 1530 mm con travesaño acreditado por el despiece. Base 1.699,45 € frente a 1.699,48 € de Productor; queda por demostrar la cota exacta y la diferencia de 0,03 €. No repetir la creación de la ficha. Segunda pasada del 25/12: se reabrió y mantiene el residuo de 0,03 €; solicitar cota original del travesaño antes de corregir.

### T8. Puertas guardadas con el fallo antiguo
- Los `Diseño específico` de puertas guardados antes conservan marco de ventana y un precio menor. Preparar una consulta de solo lectura que los localice en producción; ejecutarla solo con permiso de Sergio. Se corrigen con `Restablecer catálogo` y rehaciendo el diseño, sin cambiar importes por detrás.

### T9. Migración 0040 y publicación de la rama
- **Estado:** pendiente. Aplicada solo en `aluminior_real_test` y `aluminior_test`. No se ha consultado qué migraciones tiene producción.
- **Qué hace:** crea `albaranes`, `albaranes_lineas`, `facturas` y `facturas_lineas`, con RLS y sin acceso para `anon` ni `authenticated`. No modifica columnas ni datos existentes.
- **Orden obligatorio:** primero la migración y después `main`. Render despliega `main` solo; sin las tablas fallan Albaranes, Facturas y la ficha de cada presupuesto.
- **Decisión previa de Sergio:** al publicar, «Facturar» queda visible en producción. Las facturas de Aluminior son solo ensayo (contrato, apartado 7) y F1 no permite borrarlas. Recomendado: ocultar la emisión en producción antes de publicar. Hoy no existe ese interruptor.
- **Pasos, cada escritura con permiso expreso de Sergio:**
  1. En solo lectura, comparar `drizzle.__drizzle_migrations` de Supabase con `packages/db/migrations/meta/_journal.json`. Debe faltar únicamente la 0040; si falta otra o hay diferencias, parar.
  2. Hacer respaldo de Supabase en `export_datos/respaldos/` y comprobar que se puede leer. No se versiona.
  3. Aplicar con `npm run db:migrate`, que usa la `DATABASE_URL` del `.env` (Supabase). Confirmar antes el destino sin mostrar la clave.
  4. Comprobar las cuatro tablas vacías, RLS activo y la 0040 registrada.
  5. Integrar la rama en `main` y publicar. Comprobar en Render que el despliegue termina.
  6. En la web publicada, abrir un presupuesto, Albaranes y Facturas, sin crear documentos.
- **Vuelta atrás:** volver al despliegue anterior de Render; el código anterior no usa las tablas nuevas, que pueden quedarse. No borrarlas sin permiso.
- Para migrar en local, dar siempre la URL local explícita: el valor por defecto es producción.

## 4. Preguntas para el titular

1. ¿Cuándo escribe el PVP a mano: para redondear, por acuerdo con el cliente o porque Productor no calcula bien esa ventana?
2. ¿Cuándo factura un anticipo (línea `CAC`) y cuándo solo apunta el cobro? En 2026: una vez frente a 44. El resto del flujo está respondido con datos en el contrato de facturas.
3. ¿Por qué hay seis facturas al 0 % de IVA?

## 5. Entorno y comprobación

- Docker `aluminior_pg_test` en `127.0.0.1:55433`: `aluminior_real_test` tiene los diez presupuestos (260001–260010), los cinco de F1 (260011–260015) y sus cinco albaranes y facturas; `aluminior_test` es para pruebas automáticas. **Los datos están en memoria y se pierden al parar el contenedor.**
- Antes de arrancar la aplicación, mira si ya hay un servidor en el 3002: dos `next dev` a la vez estropean `.next`. La URL de un presupuesto usa su identificador interno, no su número.
- Aplicación local: configuración `web-local-real` de `.claude/launch.json`, `http://127.0.0.1:3002`.
- Compacto: Productor guarda el alto de la ventana. En Aluminior se teclea `Largo` + `AltoCajon`, con «Descontar del hueco» marcado.
- El equipo tiene poca memoria: suites y tipos de uno en uno, con `--pool=threads --maxWorkers=1 --minWorkers=1`.
- Última verificación, 23/12, tras F1: core 1.234/1.234; db 56/56; web 1.130/1.135 en la pasada completa, y las 5 restantes (límite de 5 s) pasan al repetir solos `linea-valorada` y `gastos`; tipos de core y web sin errores; arquitectura sin infracciones.
- Pruebas con base de datos: `TEST_DATABASE_URL` debe decir `localhost`, no `127.0.0.1`; si no, la conexión exige TLS y falla.
- Cada entrega: prueba con control negativo, `npm run typecheck`, `npm run check:architecture`, recorrido en la interfaz con reapertura y actualización de estado, roadmap y este relevo.
- July desde este equipo: `powershell -File C:\Users\laral\Documents\Memor-IA\apps\july\scripts\july.ps1 <orden>`. El MCP no conecta porque está configurado con `pwsh`, que no está instalado.

## 6. Mensaje para iniciar Codex

> Continúa Aluminior en `C:\Users\laral\Documents\Aluminior`. Lee `AGENTS.md` y `docs/RELEVO-CODEX-2026-12-23.md` completos y sigue ese relevo. T1, T2 y la entrega F1 de T3 están hechas: lee también `docs/paridad/CONTRATO-FACTURAS-2026-12-23.md` y haz solo la entrega F2. Antes de escribir código o migraciones, enséñame el esquema de tablas. Los cambios de T1 y F1 están en esa rama con commit local, sin publicar; no repitas lo que figura como hecho. Trabaja en la rama indicada, sin publicar ni desplegar, y con migraciones solo en local. Comprueba cada resultado al céntimo contra Productor desde la interfaz y dime con claridad qué sale por cálculo, qué lleva PVP manual y qué no has podido verificar.
