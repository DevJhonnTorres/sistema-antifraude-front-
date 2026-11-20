// =====================================================================
// [API] [TIPOS] Funciones tipadas para cada endpoint del backend
//
// QUE HACE: agrupa una funcion por endpoint (apiAuth, apiVotante, apiAdmin).
// Las tiendas Pinia usan estas funciones; los componentes NO llaman a la API directo.
// COMO FUNCIONA:
//   1) cada funcion usa el cliente `http` (services/http.ts) con una ruta relativa.
//   2) la respuesta se tipa con los contratos de src/types/api.ts y se devuelve `.data`.
//   3) los ids van con encodeURIComponent para no romper la URL.
// QUIEN LO USA: stores/auth.ts (apiAuth), stores/encuestas.ts y stores/votante.ts
//   (apiVotante), stores/admin.ts (apiAdmin). tests/tiendas.test.ts lo simula con vi.mock.
// SI QUIERES CAMBIAR ALGO:
//   - Para agregar una llamada nueva -> agrega la funcion aqui, su tipo en
//     src/types/api.ts, una accion en la tienda y el endpoint en
//     backend/src/routes/index.ts (con su schema en backend/src/schemas/index.ts).
//   - Para cambiar la ruta de un endpoint -> edita la cadena aqui y TAMBIEN
//     backend/src/routes/index.ts (deben coincidir exactamente).
//   - Para cambiar la URL base del backend -> NO es aqui: ve a services/http.ts (baseURL).
// =====================================================================
import { http } from './http';
import type {
  EncuestaAdmin,
  EncuestaPublica,
  FiltroAuditoria,
  NuevaEncuesta,
  RegistroAuditoria,
  RespuestaSesion,
  RespuestaVoto,
  RespuestaVotoEnviada,
  ResultadosEncuesta,
  SenalesCliente,
  TokenVoto,
  VerificacionAuditoria,
} from '../types/api';

// ----- [API] [AUTENTICACION] -----
/**
 * [API] [AUTENTICACION] apiAuth: endpoints de sesion del administrador.
 * COMO FUNCIONA: 1) cada funcion hace una peticion con `http` (ya lleva el
 * token y la cookie). 2) devuelve solo `.data` tipado.
 *   - login: POST /auth/login. refrescar: POST /auth/refresh (usa la cookie
 *     HttpOnly del refresh token). logout: POST /auth/logout.
 *   - logoutTodas: POST /auth/logout-todas (cierra todos los dispositivos).
 * RECIBE / DEVUELVE: login(email, password) -> RespuestaSesion; logoutTodas -> { sesiones_cerradas }.
 * ERRORES: lanza el error de Axios; las tiendas lo traducen con mensajeError().
 * SI QUIERES CAMBIAR: la ruta de un endpoint -> edita aqui y TAMBIEN
 *   backend/src/routes/index.ts. La logica de sesion -> src/stores/auth.ts.
 */
export const apiAuth = {
  login: async (email: string, password: string): Promise<RespuestaSesion> =>
    (await http.post<RespuestaSesion>('/auth/login', { email, password })).data,
  refrescar: async (): Promise<RespuestaSesion> => (await http.post<RespuestaSesion>('/auth/refresh')).data,
  logout: async (): Promise<void> => {
    await http.post('/auth/logout');
  },
  logoutTodas: async (): Promise<{ sesiones_cerradas: number }> =>
    (await http.post<{ sesiones_cerradas: number }>('/auth/logout-todas')).data,
};

// ----- [API] votante -----
/**
 * [API] apiVotante: endpoints publicos (no requieren sesion de admin).
 * COMO FUNCIONA: 1) listarEncuestas / obtenerEncuesta leen encuestas activas.
 * 2) solicitarToken (paso 1) manda huella + senales y recibe un token de un
 * solo uso. 3) votar (paso 2) manda token + huella + respuestas.
 * RECIBE / DEVUELVE: ver los tipos en src/types/api.ts (EncuestaPublica, TokenVoto, RespuestaVoto).
 * ERRORES: el backend puede responder codigos como YA_VOTO (ver stores/votante.ts).
 * SI QUIERES CAMBIAR: lo que se envia al votar -> edita aqui, src/types/api.ts
 *   (RespuestaVotoEnviada) y TAMBIEN backend/src/schemas/index.ts (valida el cuerpo).
 */
export const apiVotante = {
  listarEncuestas: async (): Promise<EncuestaPublica[]> => (await http.get<EncuestaPublica[]>('/encuestas')).data,
  obtenerEncuesta: async (id: string): Promise<EncuestaPublica> =>
    (await http.get<EncuestaPublica>(`/encuestas/${encodeURIComponent(id)}`)).data,
  // [TOKEN DE VOTO] paso 1
  solicitarToken: async (id: string, huella: string, senales: SenalesCliente): Promise<TokenVoto> =>
    (await http.post<TokenVoto>(`/encuestas/${encodeURIComponent(id)}/token`, { huella, senales })).data,
  // [TABULACION] paso 2
  votar: async (
    id: string,
    token: string,
    huella: string,
    respuestas: RespuestaVotoEnviada[],
  ): Promise<RespuestaVoto> =>
    (await http.post<RespuestaVoto>(`/encuestas/${encodeURIComponent(id)}/votar`, { token, huella, respuestas })).data,
};

// ----- [API] admin -----
/**
 * [API] apiAdmin: endpoints del panel de administracion (llevan Authorization).
 * COMO FUNCIONA: 1) el interceptor de http.ts agrega el access token.
 * 2) el backend revisa el permiso con requierePermiso() en routes/index.ts.
 * RECIBE / DEVUELVE: crearEncuesta(NuevaEncuesta) -> EncuestaAdmin;
 *   cambiarEstado(id, activa, version) -> EncuestaAdmin; resultados(id) ->
 *   ResultadosEncuesta; auditoria(filtro) -> RegistroAuditoria[].
 * ERRORES: cambiarEstado puede dar CONFLICTO_VERSION (409) por [BLOQUEO OPTIMISTA].
 * SI QUIERES CAMBIAR: para AGREGAR UNA LLAMADA NUEVA a la API haz 4 pasos:
 *   1) tipo de la respuesta en src/types/api.ts, 2) funcion aqui,
 *   3) accion en la tienda (src/stores/admin.ts o encuestas.ts), 4) usala en la
 *   vista; y crea el endpoint en backend/src/routes/index.ts (con su
 *   controlador y, si recibe cuerpo, su schema en backend/src/schemas/index.ts).
 */
export const apiAdmin = {
  listarEncuestas: async (): Promise<EncuestaAdmin[]> => (await http.get<EncuestaAdmin[]>('/admin/encuestas')).data,
  crearEncuesta: async (datos: NuevaEncuesta): Promise<EncuestaAdmin> =>
    (await http.post<EncuestaAdmin>('/admin/encuestas', datos)).data,
  // [BLOQUEO OPTIMISTA] se manda la version que estaba viendo el admin
  cambiarEstado: async (id: string, activa: boolean, version: number): Promise<EncuestaAdmin> =>
    (await http.patch<EncuestaAdmin>(`/admin/encuestas/${encodeURIComponent(id)}`, { activa, version })).data,
  eliminarEncuesta: async (id: string): Promise<void> => {
    await http.delete(`/admin/encuestas/${encodeURIComponent(id)}`);
  },
  resultados: async (id: string): Promise<ResultadosEncuesta> =>
    (await http.get<ResultadosEncuesta>(`/admin/encuestas/${encodeURIComponent(id)}/resultados`)).data,
  // [AUDITORIA]
  auditoria: async (filtro: FiltroAuditoria = {}): Promise<RegistroAuditoria[]> =>
    (await http.get<RegistroAuditoria[]>('/admin/auditoria', { params: filtro })).data,
  verificarAuditoria: async (): Promise<VerificacionAuditoria> =>
    (await http.get<VerificacionAuditoria>('/admin/auditoria/verificar')).data,
};
