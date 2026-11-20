// =====================================================================
// [TIENDA PINIA] [AUTENTICACION] Sesion del administrador
//
// QUE HACE: guarda quien es el admin logueado y su access token, y ofrece login/logout/refresco.
// - [TOKEN ACCESO] vive SOLO en memoria (esta tienda). Si se recarga la
//   pagina se pierde, y se recupera llamando /auth/refresh con la cookie.
// - [TOKEN REFRESCO] nunca lo ve JavaScript: es una cookie HttpOnly.
// - Esta tienda NO se persiste en localStorage a proposito.
// COMO FUNCIONA:
//   1) login guarda la sesion con aplicarSesion.
//   2) services/http.ts agrega el token a cada peticion y, ante 401, llama refrescar (via main.ts).
//   3) el router llama asegurarSesion antes de entrar a rutas protegidas.
// QUIEN LO USA: src/main.ts, src/router/index.ts, views/AdminLoginView.vue, views/AdminView.vue y el layout.
// SI QUIERES CAMBIAR ALGO:
//   - Para cambiar cuanto antes de vencer se refresca -> margenMs en asegurarSesion (aqui).
//   - Para persistir la sesion -> NO se recomienda (seguridad); si el proyecto lo exige, usa
//     src/utils/persistencia.ts y revisa el modelo de amenazas.
//   - Para cambiar permisos de un rol -> src/utils/permisos.ts + backend/src/domain/permisos.ts.
// =====================================================================
import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { apiAuth } from '../services/api';
import { mensajeError } from '../services/http';
import type { AdminPublico, EstadoCarga, RespuestaSesion } from '../types/api';
import { rolTienePermiso, type Permiso } from '../utils/permisos';

/**
 * [TIENDA PINIA] [AUTENTICACION] useAuthStore: sesion del admin (token en memoria).
 * Estado: accessToken, expiraEn, admin, estado, error.
 * Getters: autenticado, puede(permiso). Acciones: login, refrescar, asegurarSesion, logout, logoutTodas, limpiar.
 * QUIEN LO USA: src/main.ts (conector HTTP), src/router/index.ts (guardia), vistas del admin y layout.
 * SI QUIERES CAMBIAR: que datos tiene la sesion -> RespuestaSesion/AdminPublico en src/types/api.ts
 * y el backend (backend/src/controllers/ de auth).
 */
export const useAuthStore = defineStore('auth', () => {
  // ----- [ESTADO CARGA] estado -----
  const accessToken = ref<string | null>(null);
  const expiraEn = ref<number | null>(null);
  const admin = ref<AdminPublico | null>(null);
  const estado = ref<EstadoCarga>('inactivo');
  const error = ref<string | null>(null);

  // [TOKEN REFRESCO] si varias peticiones necesitan refrescar a la vez, comparten la misma promesa
  let refrescoEnCurso: Promise<boolean> | null = null;

  // ----- getters -----
  /** [AUTENTICACION] autenticado (getter): true si hay access token y datos del admin en memoria. */
  const autenticado = computed(() => accessToken.value !== null && admin.value !== null);
  /**
   * [ROLES Y PERMISOS] puede: true si el rol del admin actual incluye `permiso` (false sin sesion).
   * Solo oculta/muestra interfaz; el backend vuelve a validar. Matriz en src/utils/permisos.ts.
   */
  const puede = (permiso: Permiso): boolean => (admin.value ? rolTienePermiso(admin.value.rol, permiso) : false);

  /** [AUTENTICACION] aplicarSesion: guarda token, expiracion y admin de una RespuestaSesion (solo en memoria). */
  const aplicarSesion = (sesion: RespuestaSesion): void => {
    accessToken.value = sesion.accessToken;
    expiraEn.value = sesion.expiraEn;
    admin.value = sesion.admin;
  };

  /** [AUTENTICACION] limpiar: borra la sesion local (sin llamar al servidor). La usan logout, refrescar fallido y main.ts (alExpirar). */
  const limpiar = (): void => {
    accessToken.value = null;
    expiraEn.value = null;
    admin.value = null;
  };

  // ----- acciones -----
  /**
   * [BOTON INICIAR SESION] login: inicia sesion con correo y clave.
   * COMO FUNCIONA: 1) estado='cargando'. 2) apiAuth.login. 3) aplicarSesion. 4) estado='listo'.
   * RECIBE: email, password. DEVUELVE: true si entro, false si fallo (error con mensajeError, estado='error').
   */
  const login = async (email: string, password: string): Promise<boolean> => {
    estado.value = 'cargando';
    error.value = null;
    try {
      aplicarSesion(await apiAuth.login(email, password));
      estado.value = 'listo';
      return true;
    } catch (e) {
      error.value = mensajeError(e);
      estado.value = 'error';
      return false;
    }
  };

  /**
   * [TOKEN REFRESCO] refrescar: pide un access token nuevo usando la cookie HttpOnly.
   * COMO FUNCIONA: 1) si ya hay un refresh en curso devuelve ESA promesa (evita pedir N refresh
   * a la vez). 2) apiAuth.refrescar(); si sirve, aplicarSesion; si falla, limpiar. 3) al terminar libera la promesa.
   * DEVUELVE: Promise<boolean> (true si la sesion se recupero). No lanza.
   * QUIEN LO USA: interceptor 401 de services/http.ts (via main.ts) y asegurarSesion.
   */
  const refrescar = (): Promise<boolean> => {
    refrescoEnCurso ??= apiAuth
      .refrescar()
      .then((sesion) => {
        aplicarSesion(sesion);
        return true;
      })
      .catch(() => {
        limpiar();
        return false;
      })
      .finally(() => {
        refrescoEnCurso = null;
      });
    return refrescoEnCurso;
  };

  /**
   * [GUARDIA DE NAVEGACION] asegurarSesion: true si hay sesion valida (o se pudo recuperar con la cookie).
   * COMO FUNCIONA: 1) si el token sigue vigente (con margen de 30 s, `margenMs`) devuelve true.
   * 2) si no, intenta refrescar(). DEVUELVE: Promise<boolean>. QUIEN LO USA: src/router/index.ts (beforeEach).
   * SI QUIERES CAMBIAR: el margen de anticipacion -> edita `margenMs` aqui.
   */
  const asegurarSesion = async (): Promise<boolean> => {
    const margenMs = 30_000;
    if (autenticado.value && expiraEn.value !== null && expiraEn.value - margenMs > Date.now()) return true;
    return refrescar();
  };

  /** [BOTON CERRAR SESION] logout: avisa al servidor (borra la cookie) y SIEMPRE limpia la sesion local (finally). */
  const logout = async (): Promise<void> => {
    try {
      await apiAuth.logout();
    } finally {
      limpiar();
    }
  };

  /** [BOTON CERRAR TODAS LAS SESIONES] logoutTodas: cierra la sesion en todos los dispositivos y limpia la local. */
  const logoutTodas = async (): Promise<void> => {
    try {
      await apiAuth.logoutTodas();
    } finally {
      limpiar();
    }
  };

  return {
    accessToken,
    admin,
    estado,
    error,
    autenticado,
    puede,
    login,
    refrescar,
    asegurarSesion,
    logout,
    logoutTodas,
    limpiar,
  };
});
