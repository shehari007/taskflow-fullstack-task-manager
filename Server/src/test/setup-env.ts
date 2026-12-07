import { randomBytes } from 'node:crypto';

/**
 * `config/env.ts` validates `process.env` the moment it is imported and exits
 * the process on anything missing. These values satisfy it without touching a
 * real database or real secrets; anything already set in the environment wins.
 */
const defaults: Record<string, string> = {
  NODE_ENV: 'test',
  LOG_LEVEL: 'fatal',
  DATABASE_URL: 'postgres://taskflow:taskflow@127.0.0.1:5432/taskflow_test',
  JWT_ACCESS_SECRET: randomBytes(32).toString('hex'),
  JWT_REFRESH_SECRET: randomBytes(32).toString('hex'),
  ENCRYPTION_KEY: randomBytes(32).toString('base64'),
  ROOT_PASSWORD: 'unit-test-root-password',
};

for (const [key, value] of Object.entries(defaults)) {
  process.env[key] ??= value;
}
