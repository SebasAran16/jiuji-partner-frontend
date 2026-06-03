import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    root: '.',
    include: ['test/unit/**/*.spec.{ts,tsx}'],
    setupFiles: ['test/setup.ts'],
    env: { NODE_ENV: 'test' },
  },
  resolve: {
    alias: { '@': resolve(__dirname, 'src') },
  },
});
