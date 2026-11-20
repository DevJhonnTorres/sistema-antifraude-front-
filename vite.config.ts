// =====================================================================
// [CONFIGURACION] Vite: plugin de Vue, inspector de desarrollo y proxy de desarrollo
//
// QUE HACE: configura el servidor de desarrollo y la compilacion del frontend.
// COMO FUNCIONA:
//   1) plugin de Vue para compilar los .vue; vueDevTools agrega el inspector.
//   2) server.proxy redirige '/api' a http://127.0.0.1:3000 (el backend local).
// QUIEN LO USA: los comandos `npm run dev` y `npm run build` (package.json).
// SI QUIERES CAMBIAR ALGO:
//   - Para cambiar el puerto o URL del backend local -> edita `target` del proxy (aqui) y el
//     PORT del backend (backend/.env). En produccion NO se usa: lo hace frontend/vercel.json.
//   - Para cambiar la URL base que usa el front -> VITE_API_URL en frontend/.env (src/services/http.ts).
//   - Para cambiar el editor del inspector -> `launchEditor` (aqui).
// =====================================================================
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';
// [DESARROLLO] inspector: Option+Shift+D en el navegador -> clic en un elemento abre su archivo en VS Code
import vueDevTools from 'vite-plugin-vue-devtools';

// [SEGURIDAD] el proxy hace que front y API compartan origen en desarrollo:
// asi la cookie SameSite=Strict del refresh token viaja sin problemas
export default defineConfig({
  plugins: [vue(), vueDevTools({ launchEditor: 'code' })],
  server: {
    proxy: {
      '/api': { target: 'http://127.0.0.1:3000', changeOrigin: true },
    },
  },
});
