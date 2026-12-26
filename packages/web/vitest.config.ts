import { defineConfig } from 'vitest/config'

/** Toda prueba que abre PostgreSQL se llama así; las demás corren sin base. */
export const CON_BASE = '**/*.integracion.test.ts'

/**
 * Pruebas de los módulos de servidor de la aplicación web y de los bloques de
 * interfaz que se pueden comprobar sin DOM. La verificación visual sigue siendo
 * la comparación de tarea con Productor descrita en PARIDAD-PRODUCTOR.md.
 *
 * Esta configuración sirve para lanzar un fichero suelto. La suite completa va
 * en dos órdenes: `vitest.sin-base.config.ts` y `vitest.con-base.config.ts`.
 */
export default defineConfig({
  // `jsx: preserve` del tsconfig lo resuelve Next; vitest necesita el suyo.
  esbuild: { jsx: 'automatic' },
  test: {
    include: ['app/**/*.test.ts', 'app/**/*.test.tsx', 'lib/**/*.test.ts'],
    exclude: ['**/node_modules/**', '.next/**'],
    // Las migraciones se aplican UNA vez, antes del primer worker: varias
    // suites migrando en paralelo se pisan el DDL. Ver `pruebas/migrar.ts`.
    globalSetup: ['./pruebas/migrar.ts'],
  },
})
