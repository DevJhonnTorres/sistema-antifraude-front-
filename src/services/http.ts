// =====================================================================
// [API] [INTERCEPTOR] [REINTENTOS] [ERRORES] Cliente HTTP (Axios) con interceptores
//
// QUE HACE: crea el cliente `http` que usan todas las llamadas al backend y
// ofrece helpers para convertir errores en mensajes (mensajeError, codigoError, estadoHttp).
// COMO FUNCIONA:
//   1) [INTERCEPTOR] peticion: agrega Authorization (access token en memoria)
//      y x-correlation-id para rastrear la peticion en los logs.
//   2) [INTERCEPTOR] respuesta 401: pide un access token nuevo con la cookie
//      (una sola vez aunque fallen varias peticiones a la vez) y reintenta.
//   3) [REINTENTOS] GET con error de red o 502/503/504: reintenta con espera exponencial.
// QUIEN LO USA: services/api.ts (http), main.ts (configurarAutenticacion),
//   las tiendas (mensajeError, codigoError) y tests/tiendas.test.ts (mensajeError).
// SI QUIERES CAMBIAR ALGO:
//   - Para cambiar reintentos o tiempos -> edita MAX_REINTENTOS, ESTADOS_REINTENTABLES
//     y la espera `300 * 2 ** intentos` en el interceptor de respuesta (aqui mismo).
//   - Para cambiar el timeout -> edita `timeout` en la instancia `http` (aqui).
//   - Para cambiar la URL del backend -> edita VITE_API_URL en frontend/.env (tipo en
//     env.d.ts); en desarrollo tambien el proxy de vite.config.ts y en Vercel
//     frontend/vercel.json (rewrites de /api/*).
//   - Para cambiar el texto de un error -> edita mensajeError (aqui).
// =====================================================================
import axios, { AxiosError, AxiosHeaders, type AxiosInstance, type InternalAxiosRequestConfig } from 'axios';
import type { ErrorApi } from '../types/api';

/**
 * [TIPOS] ConfigConControl: la config de Axios + dos marcas propias.
 * _intentos: cuantas veces se reintento (ver [REINTENTOS]).
 * _yaRefrescado: evita refrescar el token mas de una vez por peticion (anti bucle).
 */
interface ConfigConControl extends InternalAxiosRequestConfig {
  _intentos?: number;
  _yaRefrescado?: boolean;
}

/**
 * [AUTENTICACION] ConectorAutenticacion: contrato que la tienda auth cumple.
 * obtenerToken: devuelve el access token en memoria. refrescar: pide uno nuevo
 * y dice si funciono. alExpirar: se llama si el refresh falla (sesion perdida).
 * Se usa un conector (en vez de importar la tienda) para evitar una
 * dependencia circular http.ts <-> stores/auth.ts.
 */
interface ConectorAutenticacion {
  obtenerToken: () => string | null;
  refrescar: () => Promise<boolean>;
  alExpirar: () => void;
}

let conector: ConectorAutenticacion | null = null;

/**
 * [AUTENTICACION] configurarAutenticacion: registra el conector de sesion.
 * COMO FUNCIONA: 1) main.ts lo llama una vez al arrancar. 2) los interceptores
 * leen `conector` en cada peticion. Sin conector, no se agrega token ni se refresca.
 * RECIBE: { obtenerToken, refrescar, alExpirar }. DEVUELVE: nada.
 * SI QUIERES CAMBIAR: que pasa al expirar la sesion -> ve a src/main.ts (alExpirar).
 */
export const configurarAutenticacion = (c: ConectorAutenticacion): void => {
  conector = c;
};

/**
 * [API] [CONFIGURACION] http: instancia unica de Axios para todo el frontend.
 * - baseURL: VITE_API_URL (ver .env y env.d.ts); si no existe usa '/api'.
 *   En desarrollo '/api' lo redirige el proxy de vite.config.ts a localhost:3000;
 *   en Vercel lo reescribe vercel.json hacia el backend.
 * - timeout: 15 s (15_000 ms). Al vencer, mensajeError() dice "tardo demasiado".
 * - withCredentials: el navegador manda la cookie HttpOnly del refresh token.
 * SI QUIERES CAMBIAR:
 *   - la URL del backend -> edita VITE_API_URL en frontend/.env; si usas un
 *     dominio distinto al del front, la cookie SameSite=Strict NO viajara: mejor
 *     cambia el destino en frontend/vercel.json (rewrites) y vite.config.ts (proxy).
 *   - el tiempo maximo de espera -> edita `timeout` aqui.
 */
export const http: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
  timeout: 15_000,
  withCredentials: true,
});

/**
 * [REINTENTOS] MAX_REINTENTOS: cuantas veces se repite un GET fallido (3 => 4 intentos en total).
 * SI QUIERES CAMBIAR: la cantidad -> edita esta constante. La espera entre
 * intentos (300 ms * 2^intento) esta en el interceptor de respuesta, mas abajo.
 */
const MAX_REINTENTOS = 3;
/** [REINTENTOS] ESTADOS_REINTENTABLES: codigos HTTP que se consideran fallas temporales del servidor. Agrega o quita codigos aqui. */
const ESTADOS_REINTENTABLES = new Set([502, 503, 504]);
/** [REINTENTOS] esperar: pausa asincrona de `ms` milisegundos (usada para la espera exponencial). */
const esperar = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

/**
 * [INTERCEPTOR] peticion saliente.
 * COMO FUNCIONA: 1) agrega x-correlation-id (UUID nuevo) para rastrear la
 * peticion en los logs del backend y en la auditoria. 2) si hay access token en
 * memoria y la peticion no trae Authorization, agrega `Bearer <token>`.
 * SI QUIERES CAMBIAR: un encabezado nuevo -> agregalo aqui y TAMBIEN permitelo
 * en el CORS del backend (backend/src/app.ts) si el front y la API son de origen distinto.
 */
http.interceptors.request.use((config) => {
  const headers = AxiosHeaders.from(config.headers);
  headers.set('x-correlation-id', crypto.randomUUID());
  // [AUTENTICACION] el token sale del conector (tienda auth), no de localStorage
  const token = conector?.obtenerToken();
  if (token && !headers.has('Authorization')) headers.set('Authorization', `Bearer ${token}`);
  config.headers = headers;
  return config;
});

/**
 * [INTERCEPTOR] respuesta con error: dos mecanismos independientes.
 * COMO FUNCIONA:
 *   1) [TOKEN REFRESCO] si llega 401 (y la ruta no es /auth/*) se refresca el
 *      token UNA vez (_yaRefrescado) y se repite la peticion; si el refresh
 *      falla se llama conector.alExpirar() y se lanza el error original.
 *   2) [REINTENTOS] si es un GET y el fallo es temporal (sin respuesta o 502/503/504)
 *      se repite hasta MAX_REINTENTOS veces con espera exponencial.
 *   Los POST/PATCH/DELETE NUNCA se reintentan solos (no son idempotentes: un voto doble seria fraude).
 * ERRORES: cualquier otro caso se relanza (`throw error`) para que la tienda lo muestre.
 * SI QUIERES CAMBIAR: los tiempos de espera -> edita `300 * 2 ** intentos` abajo;
 *   la cantidad -> MAX_REINTENTOS; que codigos reintentar -> ESTADOS_REINTENTABLES.
 */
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
/**
 * [ERRORES] esErrorApi: type guard; true si `dato` tiene la forma ErrorApi del
 * backend (objeto con `error` string). Protege contra respuestas ajenas
 * (ej: HTML de un proxy). SI QUIERES CAMBIAR: la forma del error -> ErrorApi en
 * src/types/api.ts y el middleware de errores del backend (backend/src/middlewares).
 */
const esErrorApi = (dato: unknown): dato is ErrorApi =>
  typeof dato === 'object' && dato !== null && 'error' in dato && typeof dato.error === 'string';

/**
 * [ERRORES] mensajeError: convierte cualquier error en texto para mostrar al usuario.
 * COMO FUNCIONA: 1) si es error de Axios con cuerpo ErrorApi -> "mensaje: detalle1. detalle2".
 * 2) si fue timeout -> "El servidor tardo demasiado en responder". 3) si no hubo
 * respuesta util -> "No se pudo conectar con el servidor". 4) si es Error normal -> su message.
 * RECIBE: e (unknown). DEVUELVE: string. ERRORES: nunca lanza.
 * SI QUIERES CAMBIAR: los textos -> edita aqui (tests/tiendas.test.ts los comprueba).
 */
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

/**
 * [ERRORES] codigoError: codigo de error del backend (ej: 'CONFLICTO_VERSION',
 * 'YA_VOTO') para decidir que hacer. DEVUELVE: el codigo, o null si no es un error de la API.
 * QUIEN LO USA: stores/admin.ts (alternarEstado) y stores/votante.ts (enviarVoto).
 * SI QUIERES CAMBIAR: los codigos los define el backend -> backend/src (clases de error).
 */
export const codigoError = (e: unknown): string | null => {
  if (!axios.isAxiosError(e)) return null;
  const datos: unknown = e.response?.data;
  return esErrorApi(datos) ? datos.codigo : null;
};

/** [ERRORES] estadoHttp: codigo de estado HTTP (401, 409...) del error, o null si no hubo respuesta. */
export const estadoHttp = (e: unknown): number | null => (axios.isAxiosError(e) ? (e.response?.status ?? null) : null);
