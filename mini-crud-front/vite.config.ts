import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// El front consulta /api y Vite lo reenvía al servidor de Node (puerto 3001).
export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/api': 'http://localhost:3001' } },
  test: { environment: 'node' },
})
