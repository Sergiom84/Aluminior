# Relevo a Codex — 23/12/2026

Encargo vigente. Objetivo de Sergio: que Aluminior genere los mismos presupuestos y facturas que Productor, comprobado al céntimo y desde la interfaz, como lo haría el titular.

## 1. Antes de tocar nada

1. Carpeta `C:\Users\laral\Documents\Aluminior`, rama `fix/diez-presupuestos-diciembre-2026` (sale de `main` en `e938e63`; sin publicar). Comprueba `git status --short --branch` y `git log --oneline -3`.
2. Lee `AGENTS.md`, la primera entrada de `docs/ESTADO-ACTUAL.md` y la línea 3 de `ROADMAP-PARIDAD-PRODUCTOR.md`. El detalle privado está en `export_datos/revision-231226/REVISION.md`: no se versiona ni se citan clientes.
3. `PROMPT-GR1-OTRO-AGENTE.md` está sin seguimiento y es antiguo: no lo sigas ni lo borres.

**Límites.** No publicar, desplegar ni tocar Supabase o Render sin que Sergio lo pida. Empresa `0016`: solo mirar; las pruebas en Productor, en la `0017`. No abrir el MDB activo: trabajar sobre copia. No inventar reglas: sin evidencia, se documenta como hipótesis. El PVP manual no cuenta como paridad del cálculo.

## 2. Ya hecho, no repetir

Los presupuestos 260663–260672 tienen en local la misma base, IVA y total que Productor. Seis por cálculo automático (260664, 260666, 260667, 260669, 260670 y 260672) y cuatro con PVP manual (260663, 260665, 260668 y 260671).

También están hechos: puertas en `Diseño específico`, PVP manual al editar, mosquitera de ventana, `Aca. Acc.` vacío, cotas `FI`/`FS`, descuento general, `COM017` por m², `VARIOS` con descripción y notas, y tubo superior `GMTUB60X60`.

## 3. Tareas, en orden

### T1. Ventanas `03V` con lados inclinados
- **Problema:** las dos `03V` del 260663 (547,00 € y 637,90 €) solo cuadran con PVP manual. El diseñador no admite marcos inclinados.
- **Dónde:** `packages/core/src/despiece/diseno-propio/`, `packages/core/src/estructuras/diseno-propio/` y `[id]/_components/disenador/diseno-propio/` en la web de presupuestos.
- **Cómo:** demuestra primero la regla de cortes, ángulos y vidrio con los diseños reales y `scripts/contraste-diseno-propio.ts`.
- **Hecho cuando:** las dos líneas salen al céntimo sin PVP manual desde la interfaz, y el contraste conserva al menos 567 pares idénticos de 1.017. Si no hay regla demostrable, queda documentado.

### T2. Contrato de facturas con origen y anticipos
- **Problema:** Aluminior no tiene módulo de facturas.
- **Evidencia:** facturas 260224–260233. La 260232 descuenta 801,53 € con una línea `CAC` negativa, cobrados en la 260225; la 260233 guarda referencia de origen.
- **Hecho cuando:** hay un documento en `docs/paridad/` con flujo desde presupuesto o pedido, campos, numeración, relaciones, anticipos y casos de aceptación al céntimo, separando lo demostrado de las hipótesis, y una partición en entregas. Sin código ni migraciones hasta que Sergio lo apruebe.

### T3. Implementar facturas
- Depende de T2 aprobada. Hecho cuando las diez facturas 260224–260233 se reproducen en local desde la interfaz con la misma base, IVA y total.

### T4. Tres diferencias sin regla
| Documento | Automático | Productor | Pista |
|---|---:|---:|---|
| 260665, una línea `1O` | 744,97 € | 745,82 € | Medida del vidrio, 0,7344 m² |
| 260671 | 364,82 € | 364,80 € | Redondeo de `GM307` |
| 260668, cuatro líneas | | 0,01–0,04 € por línea | Cómo se aplica la comisión |

Consulta antes `docs/paridad/CAUSAS-CERRADAS.md`. Una regla solo entra si explica otros documentos además del suyo y no empeora ninguno. Hecho cuando cada diferencia tiene regla demostrada o queda cerrada con su evidencia.

### T5. PDF frente al impreso de Productor
- Comparar los diez presupuestos: textos, orden, dibujos, medidas, precios, descuento, saltos de página y pie. Los importes del PDF del 260663 son correctos; el aspecto no se ha comparado.
- Resolver aquí tres dudas: orden del texto de la mosquitera en la descripción (hoy es hipótesis), alto que se imprime con compacto y descripción comercial de la serie.

### T6. Dibujos que faltan
- `3HO` y el tubo superior `GMTUB60X60` se valoran, pero no se dibujan.

### T7. Redibujar el 260672 desde la interfaz
- Sus totales cuadran, pero el cerramiento se cargó por el servicio de alta. Hay que montarlo en el diseñador, guardarlo, reabrirlo y obtener 1.699,48 € de base y 2.056,37 € de total.

### T8. Puertas guardadas con el fallo antiguo
- Los `Diseño específico` de puertas guardados antes conservan marco de ventana y un precio menor. Preparar una consulta de solo lectura que los localice en producción; ejecutarla solo con permiso de Sergio. Se corrigen con `Restablecer catálogo` y rehaciendo el diseño, sin cambiar importes por detrás.

## 4. Preguntas para el titular

1. ¿Cuándo escribe el PVP a mano: para redondear, por acuerdo con el cliente o porque Productor no calcula bien esa ventana?
2. Al facturar, ¿parte siempre del presupuesto o pasa antes por pedido? ¿Cómo descuenta los anticipos?

## 5. Entorno y comprobación

- Docker `aluminior_pg_test` en `127.0.0.1:55433`: `aluminior_real_test` tiene los diez presupuestos (260001–260010) y `aluminior_test` es para pruebas automáticas. **Los datos están en memoria y se pierden al parar el contenedor.**
- Aplicación local: configuración `web-local-real` de `.claude/launch.json`, `http://127.0.0.1:3002`.
- Compacto: Productor guarda el alto de la ventana. En Aluminior se teclea `Largo` + `AltoCajon`, con «Descontar del hueco» marcado.
- El equipo tiene poca memoria: suites y tipos de uno en uno, con `--pool=threads --maxWorkers=1 --minWorkers=1`.
- Última verificación, 23/12: core 1.195/1.195; web de presupuestos 1.036/1.037, con la prueba restante corregida y repetida; tipos de core y web sin errores; arquitectura sin infracciones.
- Cada entrega: prueba con control negativo, `npm run typecheck`, `npm run check:architecture`, recorrido en la interfaz con reapertura y actualización de estado, roadmap y este relevo.
- July desde este equipo: `powershell -File C:\Users\laral\Documents\Memor-IA\apps\july\scripts\july.ps1 <orden>`. El MCP no conecta porque está configurado con `pwsh`, que no está instalado.

## 6. Mensaje para iniciar Codex

> Continúa Aluminior en `C:\Users\laral\Documents\Aluminior`. Lee `AGENTS.md` y `docs/RELEVO-CODEX-2026-12-23.md` completos y sigue ese relevo. Empieza por T1 y T2; no repitas lo que figura como hecho. Trabaja en la rama indicada, sin publicar ni desplegar. Comprueba cada resultado al céntimo contra Productor desde la interfaz y dime con claridad qué sale por cálculo, qué lleva PVP manual y qué no has podido verificar.
