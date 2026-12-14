import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Leitet /albums an die Go-API weiter (kein CORS nötig)
export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/albums': 'http://localhost:8080', '/login': 'http://localhost:8080' } },
})
