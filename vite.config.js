import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// plugin para leer archivos .vue y proxy para que /api llegue al backend en desarrollo
export default defineConfig({
  plugins: [vue()],
  server: {
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
})
