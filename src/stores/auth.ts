// =====================================================================
// [TIENDA PINIA] [AUTENTICACION] Sesion del administrador
// - [TOKEN ACCESO] vive SOLO en memoria (esta tienda). Si se recarga la
//   pagina se pierde, y se recupera llamando /auth/refresh con la cookie.
// - [TOKEN REFRESCO] nunca lo ve JavaScript: es una cookie HttpOnly.
// - Esta tienda NO se persiste en localStorage a proposito.
// =====================================================================
import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { apiAuth } from '../services/api';
import { mensajeError } from '../services/http';
import type { AdminPublico, EstadoCarga, RespuestaSesion } from '../types/api';
import { rolTienePermiso, type Permiso } from '../utils/permisos';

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
  const autenticado = computed(() => accessToken.value !== null && admin.value !== null);
  const puede = (permiso: Permiso): boolean => (admin.value ? rolTienePermiso(admin.value.rol, permiso) : false);

  const aplicarSesion = (sesion: RespuestaSesion): void => {
    accessToken.value = sesion.accessToken;
    expiraEn.value = sesion.expiraEn;
    admin.value = sesion.admin;
  };

  const limpiar = (): void => {
    accessToken.value = null;
    expiraEn.value = null;
    admin.value = null;
  };

  // ----- acciones -----
  // [BOTON INICIAR SESION]
  // [CAMPO EDAD] opcional para no romper otros llamados a login
  const login = async (email: string, password: string, edad?: number): Promise<boolean> => {
    estado.value = 'cargando';
    error.value = null;
    try {
      aplicarSesion(await apiAuth.login(email, password, edad));
      estado.value = 'listo';
      return true;
    } catch (e) {
      error.value = mensajeError(e);
      estado.value = 'error';
      return false;
    }
  };

  // [TOKEN REFRESCO] pide un access token nuevo usando la cookie HttpOnly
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

  // [GUARDIA DE NAVEGACION] true si hay sesion valida (o se pudo recuperar con la cookie)
  const asegurarSesion = async (): Promise<boolean> => {
    const margenMs = 30_000;
    if (autenticado.value && expiraEn.value !== null && expiraEn.value - margenMs > Date.now()) return true;
    return refrescar();
  };

  // [BOTON CERRAR SESION]
  const logout = async (): Promise<void> => {
    try {
      await apiAuth.logout();
    } finally {
      limpiar();
    }
  };

  // [BOTON CERRAR TODAS LAS SESIONES]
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
