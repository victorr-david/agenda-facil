import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
// O proxy envia as chamadas "/api" para o backend (evita problemas de CORS em desenvolvimento).
// Mude o destino com VITE_BACKEND_URL no .env do front, se o backend rodar em outra porta.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '')
  const backend = env.VITE_BACKEND_URL || 'http://localhost:3000'
  const proxy = { '/api': { target: backend, changeOrigin: true } }
  return {
    plugins: [react()],
    server: { port: 5173, proxy },
    preview: { port: 4173, proxy },
  }
})
