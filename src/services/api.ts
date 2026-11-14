// =====================================================================
// [API] Funciones tipadas para cada endpoint del backend
// Las tiendas Pinia usan estas funciones; los componentes NO llaman a la API directo.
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
export const apiAuth = {
  // [CAMPO EDAD] se envia junto al correo y la clave
  login: async (email: string, password: string, edad?: number): Promise<RespuestaSesion> =>
    (await http.post<RespuestaSesion>('/auth/login', { email, password, edad })).data,
  refrescar: async (): Promise<RespuestaSesion> => (await http.post<RespuestaSesion>('/auth/refresh')).data,
  logout: async (): Promise<void> => {
    await http.post('/auth/logout');
  },
  logoutTodas: async (): Promise<{ sesiones_cerradas: number }> =>
    (await http.post<{ sesiones_cerradas: number }>('/auth/logout-todas')).data,
};

// ----- [API] votante -----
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
