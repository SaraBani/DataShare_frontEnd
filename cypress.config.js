import { defineConfig } from 'cypress'

// Le front et l'API doivent être lancés avant ces tests.
export default defineConfig({
  e2e: {
    baseUrl: 'http://localhost:5173',
    supportFile: false,
    video: false,
  },
})
