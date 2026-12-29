import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    testTimeout: 20000, // the screens are rendered many times in one test; a busy machine can need more than the default 5 seconds
    include: ['tests/unit/**/*.test.{js,jsx}'],
    setupFiles: ['tests/unit/setup.js'],
    coverage: { provider: 'v8', include: ['src/**'], exclude: [] },
  },
});
