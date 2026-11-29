import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const source = (path: string) => fileURLToPath(new URL(`./src/${path}`, import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      '@domain': source('domain'),
      '@application': source('application'),
      '@infrastructure': source('infrastructure'),
      '@docs': source('docs'),
      '@main': source('main'),
    },
  },
  test: {
    include: ['tests/**/*.test.ts'],
  },
});
