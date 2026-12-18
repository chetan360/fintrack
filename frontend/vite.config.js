import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // PostCSS loads the shared light-blue palette from tailwind.config.js.
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/tests/setup.js',
  },
});
