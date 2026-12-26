import { defineConfig } from 'vitest/config'
import comun, { CON_BASE } from './vitest.config.ts'

/**
 * Pruebas contra el Postgres efímero, de una en una: comparten `aluminior_test`.
 * `npm run test:con-base`. El límite es mayor porque cada una siembra su catálogo.
 */
export default defineConfig({
  ...comun,
  test: {
    ...comun.test,
    include: [CON_BASE],
    pool: 'threads',
    fileParallelism: false,
    testTimeout: 30_000,
    hookTimeout: 30_000,
  },
})
