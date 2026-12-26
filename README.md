# Aluminior

Sistema de gestión para carpintería de aluminio y PVC. Productor Aluminio es
la referencia funcional y de interacción; las diferencias requieren evidencia.

Para retomar el proyecto, lee [el estado actual](docs/ESTADO-ACTUAL.md):
qué funciona, qué falta y cuál es el siguiente paso. Para Productor y el
portátil, usa la [guía de continuidad en Windows](docs/CONTINUAR-EN-WINDOWS.md). Consulta
[el índice](docs/INDICE-DOCUMENTACION.md) para encontrar evidencia e histórico.

## Desarrollo en Mac

Requisitos: Node.js 20.9+ y Docker para PostgreSQL local. El repositorio fija
npm 10.9.8 en `packageManager`; usa esa versión para instalar dependencias.

```bash
npx --yes --package=npm@10.9.8 npm ci
cp .env.example .env
docker compose -f packages/db/docker-compose.yml up -d
npm run dev:web
```

Configura `.env` para el destino de desarrollo antes de arrancar la web.
La instalación no aplica migraciones ni importa datos. La preparación y el
aislamiento de bases de pruebas están en [packages/db/README.md](packages/db/README.md).
Una base sintética no incluye el catálogo real, que se transfiere por separado.

## Comprobaciones

```bash
npm run test
npm run test:sin-base -w @aluminior/web   # web sin Docker, en paralelo
npm run test:con-base -w @aluminior/web   # web con PostgreSQL local, en serie
npm run typecheck
npm run check:architecture
```

Las pruebas de escritura utilizan PostgreSQL local desechable. Conserva los
destinos separados de cada suite; no fuerces una única base para todos los tests.

GitHub Actions ejecuta `Validación completa` en pushes a `main`/`codex/**` y en
pull requests a `main`: cuatro paquetes (`npm run test:ci`, dos workers),
arquitectura, build web y typechecks, con PostgreSQL 16 sintético. El bootstrap
crea `auth.users` y la base ETL aparte, igual que Docker local. No usa secretos
ni datos de producción. El workflow `Recorrido web sintético` mantiene por
separado la comprobación de navegador de escritorio y móvil.

La CI informa del resultado; no configura protección de ramas ni convierte
por sí sola esos checks en requisitos de merge.


## Organización

| Paquete | Responsabilidad |
|---|---|
| `packages/core` | Dominio, geometría, despiece y precios sin E/S |
| `packages/db` | Esquema Drizzle, migraciones y acceso PostgreSQL |
| `packages/etl` | Importación y comprobación de datos autorizados |
| `packages/web` | Next.js App Router, React y orquestación de servidor |

[AGENTS.md](AGENTS.md) contiene el contrato de trabajo;
[CLAUDE.md](CLAUDE.md), las instrucciones complementarias;
[ARQUITECTURA.md](ARQUITECTURA.md), las fronteras y decisiones vigentes.
El mapa funcional y sus criterios están en
[PARIDAD-PRODUCTOR.md](docs/paridad/PARIDAD-PRODUCTOR.md).

## Datos y producción

No se versionan datos reales, exportaciones, MDB, credenciales ni resultados
empresariales derivados. `export_datos/` y `output/` son privados e ignorados;
sus artefactos no se presuponen disponibles en otra copia.

El importador completo vacía tablas destino y no debe ejecutarse contra
producción. Una migración o carga remota requiere alcance explícito y un plan
de verificación reversible. El catálogo visual disponible y la valoración
completa son capacidades distintas: consulta el estado antes de intervenir.
