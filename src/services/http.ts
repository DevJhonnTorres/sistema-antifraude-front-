// =====================================================================
// [API] Cliente HTTP (Axios) con interceptores
//   [INTERCEPTOR] peticion: agrega Authorization (access token en memoria)
//                 y x-correlation-id para rastrear la peticion en los logs
//   [INTERCEPTOR] respuesta 401: pide un access token nuevo con la cookie
//                 (una sola vez aunque fallen varias peticiones a la vez) y reintenta
//   [REINTENTOS] GET con error de red o 502/503/504: reintenta con espera exponencial
// =====================================================================
import axios, { AxiosError, AxiosHeaders, type AxiosInstance, type InternalAxiosRequestConfig } from 'axios';
import type { ErrorApi } from '../types/api';

// [TIPOS] campos propios que guardamos en la config de cada peticion
interface ConfigConControl extends InternalAxiosRequestConfig {
  _intentos?: number;
  _yaRefrescado?: boolean;
}

// [AUTENTICACION] la tienda de auth se conecta aqui desde main.ts (evita dependencias circulares)
interface ConectorAutenticacion {
  obtenerToken: () => string | null;
  refrescar: () => Promise<boolean>;
  alExpirar: () => void;
}

let conector: ConectorAutenticacion | null = null;

export const configurarAutenticacion = (c: ConectorAutenticacion): void => {
  conector = c;
};

// [CONFIGURACION] withCredentials: el navegador manda la cookie HttpOnly del refresh token
export const http: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
  timeout: 15_000,
  withCredentials: true,
});

const MAX_REINTENTOS = 3;
const ESTADOS_REINTENTABLES = new Set([502, 503, 504]);
const esperar = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

// [INTERCEPTOR] peticion saliente
http.interceptors.request.use((config) => {
  const headers = AxiosHeaders.from(config.headers);
  headers.set('x-correlation-id', crypto.randomUUID());
  const token = conector?.obtenerToken();
  if (token && !headers.has('Authorization')) headers.set('Authorization', `Bearer ${token}`);
  config.headers = headers;
  return config;
});

// [INTERCEPTOR] respuesta con error
http.interceptors.response.use(
  (respuesta) => respuesta,
  async (error: unknown) => {
    if (!axios.isAxiosError(error) || !error.config) throw error;
    const config: ConfigConControl = error.config;
    const estado = error.response?.status;
    const url = config.url ?? '';

    // [TOKEN REFRESCO] access token vencido => refrescar UNA vez y repetir la peticion
    if (estado === 401 && conector && !config._yaRefrescado && !url.startsWith('/auth/')) {
      config._yaRefrescado = true;
      if (await conector.refrescar()) {
        const headers = AxiosHeaders.from(config.headers);
        headers.delete('Authorization');
        config.headers = headers;
        return http(config);
      }
      conector.alExpirar();
      throw error;
    }

    // [REINTENTOS] solo para GET (idempotente) y fallas temporales
    const esTemporal = !error.response || (estado !== undefined && ESTADOS_REINTENTABLES.has(estado));
    const intentos = config._intentos ?? 0;
    if (config.method === 'get' && esTemporal && intentos < MAX_REINTENTOS) {
      config._intentos = intentos + 1;
      await esperar(300 * 2 ** intentos); // 300ms, 600ms, 1200ms
      return http(config);
    }
    throw error;
  },
);

// ---------------------------------------------------------------------
// [ERRORES] convierte cualquier error en un mensaje claro para el usuario
// ---------------------------------------------------------------------
const esErrorApi = (dato: unknown): dato is ErrorApi =>
  typeof dato === 'object' && dato !== null && 'error' in dato && typeof dato.error === 'string';

export const mensajeError = (e: unknown): string => {
  if (axios.isAxiosError(e)) {
    const datos: unknown = e.response?.data;
    if (esErrorApi(datos)) {
      const detalle = datos.detalles?.map((d) => d.mensaje).join('. ');
      return detalle ? `${datos.error}: ${detalle}` : datos.error;
    }
    if (e.code === AxiosError.ECONNABORTED) return 'El servidor tardo demasiado en responder';
    return 'No se pudo conectar con el servidor';
  }
  return e instanceof Error ? e.message : 'Ocurrio un error inesperado';
};

// [ERRORES] codigo de error del backend (ej: 'CONFLICTO_VERSION') para decidir que hacer
export const codigoError = (e: unknown): string | null => {
  if (!axios.isAxiosError(e)) return null;
  const datos: unknown = e.response?.data;
  return esErrorApi(datos) ? datos.codigo : null;
};

export const estadoHttp = (e: unknown): number | null => (axios.isAxiosError(e) ? (e.response?.status ?? null) : null);
