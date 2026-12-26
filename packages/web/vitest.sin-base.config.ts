import { defineConfig } from 'vitest/config'
import comun, { CON_BASE } from './vitest.config.ts'

/** Pruebas sin PostgreSQL, en paralelo: `npm run test:sin-base`. No migra ni necesita Docker. */
export default defineConfig({
  ...comun,
  test: {
    ...comun.test,
    exclude: [...comun.test!.exclude!, CON_BASE],
    globalSetup: [],
    // Un equipo de 8 GB no aguanta un proceso por núcleo.
    pool: 'threads',
    maxWorkers: 4,
    // Si una prueba de aquí abre la base, falla: le falta `.integracion` en el nombre.
    env: { TEST_DATABASE_URL: 'postgres://sin-base.invalid/llamala_integracion' },
  },
})
