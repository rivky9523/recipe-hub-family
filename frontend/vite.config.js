import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// בפיתוח: מעבירים /auth ו-/api ל-security-service כדי להימנע מ-CORS.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/auth': { target: 'http://localhost:8081', changeOrigin: true },
      '/api': { target: 'http://localhost:8081', changeOrigin: true },
    },
  },
})
