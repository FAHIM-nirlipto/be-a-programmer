import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// One config file for both the dev server (Vite) and the tests (Vitest).
export default defineConfig({
  plugins: [react()],
  server: {
    // Both backends allow CORS from http://localhost:5173, so keep this port for development.
    port: 5173,
  },
  test: {
    environment: 'jsdom', // a fake browser DOM so components can render inside Node
    setupFiles: ['./src/test/setup.ts'],
    restoreMocks: true,
    unstubGlobals: true, // undo vi.stubGlobal('fetch', ...) after every test
    testTimeout: 20000, // whole-app UI tests with user-event typing are slower than unit tests
  },
});
