import { defineConfig } from 'vitest/config';

/**
 * Unit tests for the modules that need no database: settings schemas,
 * password hashing, encryption, API tokens, TOTP and the request schemas.
 *
 * Behaviour that needs PostgreSQL is covered by the scripts in `scripts/`
 * (`npm run test:smoke` and friends), which run against a live API.
 */
export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
    // Gives `config/env.ts` a valid environment before any module imports it.
    setupFiles: ['./src/test/setup-env.ts'],
  },
});
