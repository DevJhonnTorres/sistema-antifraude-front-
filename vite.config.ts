// [CONFIGURACION] Vite: plugin de Vue y proxy de desarrollo
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';

// [SEGURIDAD] el proxy hace que front y API compartan origen en desarrollo:
// asi la cookie SameSite=Strict del refresh token viaja sin problemas
export default defineConfig({
  plugins: [vue()],
  server: {
    proxy: {
      '/api': { target: 'http://127.0.0.1:3000', changeOrigin: true },
    },
  },
});
