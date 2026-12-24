# Prompt para otro agente — GR1: cota FI/FS de los fijos en GRUPO

> Copia todo lo que hay debajo de la línea y pégalo al agente (Grok, Gemini…).
> Cuando vuelva Claude, revisará el resultado contra este mismo documento.

---

Eres un ingeniero de software trabajando en el repositorio **Aluminior**
(`C:\Users\laral\Documents\Aluminior`): un sistema de gestión para carpintería de
aluminio y PVC que reproduce el comportamiento de un programa antiguo llamado
**Productor**. Monorepo TypeScript (Node 20.9+): `packages/core` (dominio puro, sin
E/S), `packages/db` (Drizzle/PostgreSQL), `packages/etl`, `packages/web` (Next.js App
Router). Los scripts de contraste viven en `scripts/`.

## Antes de tocar nada

1. Lee `AGENTS.md` entero y respétalo (arquitectura modular, ficheros pequeños, tests
   al lado del módulo, nada de emojis, documentación en la misma entrega).
2. Lee `docs/ESTADO-ACTUAL.md` (sección «Contraste masivo de GRUPO reales — 02/11/2026»),
   `docs/paridad/CONTRASTE-PRESUPUESTOS-2026-11-02.md` y la fila **GR1** de
   `ROADMAP-PARIDAD-PRODUCTOR.md`.
3. Trabaja en una rama nueva creada desde `feat/contraste-presupuestos-2026-11`
   (por ejemplo `feat/gr1-cota-fi-fs`). Comprueba antes con `git status` que está limpio.

## Reglas que no se pueden romper

- **Nunca** abras, copies ni modifiques `C:\Productor\Aluminio\EMP0016\aluminio.mdb`
  ni ningún archivo de `C:\Productor`. No ejecutes Productor.
- **Nunca** ejecutes nada contra Supabase remoto ni cambies migraciones.
- No subas a git nada de `export_datos/` (datos reales de clientes). No pongas
  nombres de clientes, números de documento ni importes individuales en código,
  tests ni documentos: solo cifras agregadas y ejemplos anónimos.
- No inventes precios: lo que no se pueda valorar queda «sin valorar», nunca a cero.
- No cambies el comportamiento existente fuera del alcance de GR1. Si algo no
  está claro, márcalo como **hipótesis** en el documento en lugar de decidirlo.
- No hagas push ni abras PR: deja commits locales. Claude los revisará.

## El problema (observado)

En el contraste de presupuestos reales, **31 GRUPO de 2026 (96 en 2023–2026)** quedan
«sin valorar» con el aviso del motor:

```
Importe incompleto: <perfil> (HV): pieza N: Variable "FI" sin valor en el contexto — en "REF-FI…"
```

(también con `"FS"`). Afecta a estructuras con fijo inferior o superior: `1OFI`,
`2OFI`, `2O+1OFI`, `1FS`, `1PFS`, `2OPFS`, y alguna `0`/`2O`/`2OD`. Es la causa con
más importe en juego de 2026 (≈140.500 €).

Causa probable (**hipótesis a comprobar**): la altura del fijo inferior/superior
(variables `FI`/`FS`) existe en Productor por elemento (tabla
`VEstructurasVariables`, campos `Estructura`, `SimboloVariable`, `Valor`,
`nLinEstr`), pero:

- el banco de contraste solo transmite cotas a estructuras sueltas
  (`scripts/lib/banco-contraste/cotas.ts`, `cotasDeCaso`), no a los módulos de un GRUPO;
- la web solo admite `fiMm` en el módulo `1OFI`
  (`packages/core/src/estructuras/cerramiento.ts`, `ModuloCerramiento.fiMm`;
  validación en `validar-configuracion-cerramiento.ts`, que solo acepta `fiMm` si
  `plantilla.codigo === '1OFI'`; geometría en `resolverGeometriaFi1Ofi`).

## Qué hay que hacer

1. **Investigar (sin datos reales en el repo).** Localiza cómo llega `FI` a una
   estructura suelta (`cotasDeCaso` → `valorarEstructura` con `cotas`) y cómo usa la
   web `fiMm` para la `1OFI` (busca `fiMm`, `FI_1OFI`, `resolverGeometriaFi1Ofi`).
   Busca también en `valorar-cerramiento.ts` (`packages/web/app/dashboard/presupuestos/_lib/cerramientos/`)
   qué parámetros recibe cada módulo (hoy pasa `cotas: null`).
2. **Diseño mínimo.** Que cada módulo de un GRUPO pueda llevar sus cotas de fijo
   (`FI` y `FS`) hasta el motor, igual que una estructura suelta:
   - En `packages/core`: ampliar el modelo del módulo de forma compatible (los
     snapshots antiguos sin el campo deben seguir siendo válidos y valorarse igual).
     Generaliza `fiMm` o añade un campo de cotas por módulo; justifica la elección.
   - En `valorar-cerramiento.ts`: pasar esas cotas a `valorarEstructura` del módulo
     en lugar de `cotas: null`.
   - En el banco (`scripts/lib/banco-contraste/geometria.ts`, `configuracionGrupo`):
     leer las variables `FI`/`FS` de cada elemento (`c.elementos[i].variables`,
     que ya vienen de `VEstructurasVariables`) y ponerlas en el módulo.
   - No toques la interfaz del configurador salvo lo imprescindible para que una
     configuración con el campo nuevo se valide; deja anotado en el documento si
     falta un campo visible para el operador.
3. **Tests** (vitest en `packages/*`, `node:test` en `scripts/`):
   - core: un módulo `2OFI` (o `1FS`) con su cota se valida; sin cota sigue igual;
     un snapshot antiguo sin el campo sigue siendo válido.
   - web: test unitario o de integración con catálogo sintético (mira
     `catalogo-j04.fixture.ts` y `receta-seis-modulos.fixture.ts`) que demuestre que
     la cota llega al motor y desaparece el aviso `Variable "FI" sin valor`.
   - scripts: test de `configuracionGrupo` que lleve `FI`/`FS` de las variables al
     módulo (fíjate en `scripts/lib/contraste-presupuestos/fixtures.ts`).
4. **Verificar**:
   ```bash
   npm run test
   ```
   ```bash
   npm run typecheck
   ```
   ```bash
   npx tsc -p scripts/tsconfig.banco-contraste.json
   ```
   ```bash
   node --import tsx --test scripts/lib/contraste-presupuestos/*.test.ts scripts/lib/banco-contraste/*.test.ts
   ```
   ```bash
   npm run check:architecture
   ```
   Si tienes Postgres local con la base `aluminior_real_test` (Docker
   `aluminior_pg_test`, puerto 55433), además:
   ```bash
   ALUMINIOR_CONTRASTE_LOCAL=1 node --import tsx --test scripts/lib/contraste-presupuestos/regresion-local.test.ts
   ```
   y repite el contraste de la 0016 (no rehagas la extracción):
   ```bash
   node --import tsx scripts/contraste-presupuestos.ts --salida export_datos/contraste-2026-11/EMP0016-copia-aluminio-20261031 --julio export_datos/EMP0016
   ```
   Anota cuántos de los 31 GRUPO `cota-fi-fs` pasan a «coincide» o «difiere» y por
   qué causa. **Los 23 que ya coincidían deben seguir coincidiendo** y los 9 casos
   de `casos-regresion.json` deben dar lo mismo, salvo el de «Cota FI/FS sin
   transmitir», que debe dejar de estar sin valorar (actualiza su esperado solo si el
   nuevo resultado está justificado). Si no tienes la base local, dilo claramente
   en el documento: el contraste real quedará para Claude.

## Documentación (obligatoria, en la misma entrega)

- `docs/paridad/CONTRASTE-PRESUPUESTOS-2026-11-02.md`: añade una sección
  «GR1 — <fecha>» con lo hecho, lo **observado** y lo que sea **hipótesis**, y las
  cifras nuevas si pudiste medir.
- `ROADMAP-PARIDAD-PRODUCTOR.md`: actualiza la fila GR1 con su etapa real
  (Implementado / Verificado) y fecha, y el «Siguiente paso».
- `docs/ESTADO-ACTUAL.md`: un párrafo breve con el resultado.
- No dejes instrucciones que manden repetir trabajo ya hecho.

## Entrega

- Commits locales en tu rama con mensajes en español tipo
  `feat(cerramientos): cota FI/FS por módulo en GRUPO (GR1)`.
- Al final, escribe un resumen con: ficheros cambiados, decisiones de diseño y
  por qué, resultado de cada comando de verificación (copia el recuento de tests),
  cifras del contraste si las hay, y lo que queda pendiente o dudoso.
- Si algo te impide avanzar (falta la base local, un test que no entiendes, un
  cambio que afectaría a documentos ya guardados), para y explícalo en vez de
  forzarlo.
