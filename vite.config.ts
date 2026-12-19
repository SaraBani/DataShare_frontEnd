/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    // Les liens de partage du back pointent vers ce port (APP_URL).
    port: 5173,
    strictPort: true,
    // Les appels à /api sont relayés vers le back .NET : pas de problème de CORS.
    proxy: {
      '/api': 'http://localhost:5000',
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: true,
  },
})
