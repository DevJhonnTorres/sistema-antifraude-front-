import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// plugin para leer archivos .vue y proxy para que /api llegue al backend en desarrollo
export default defineConfig({
  plugins: [vue()],
  server: {
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:3000',
        changeOrigin: true,
      },
    },
  },
})
