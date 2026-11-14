// =====================================================================
// [TIPOS] Contratos de la API (deben coincidir con el backend)
// Ningun dato de la red se usa sin pasar por uno de estos tipos.
// =====================================================================

// [ROLES Y PERMISOS]
export type Rol = 'superadmin' | 'admin' | 'auditor';

export interface AdminPublico {
  id: string;
  email: string;
  nombre: string;
  rol: Rol;
}

// [AUTENTICACION] respuesta de /auth/login y /auth/refresh
export interface RespuestaSesion {
  accessToken: string;
  expiraEn: number; // milisegundos epoch
  admin: AdminPublico;
}

export interface PreguntaPublica {
  id: string;
  texto: string;
  opciones: string[];
  orden: number;
}

// [TIPOS] encuesta vista por el votante
export interface EncuestaPublica {
  id: string;
  titulo: string;
  descripcion: string;
  created_at: string;
  preguntas: PreguntaPublica[];
}

// [TIPOS] encuesta vista por el admin
export interface EncuestaAdmin extends EncuestaPublica {
  activa: boolean;
  creado_por: string | null;
  redes_permitidas: string[];
  total_votos: number;
  version: number; // [BLOQUEO OPTIMISTA]
  updated_at: string;
}

export interface NuevaEncuesta {
  titulo: string;
  nombre: string; // [CAMPO NOMBRE] entre 3 y 15 caracteres
  descripcion: string;
  redes_permitidas: string[];
  preguntas: { texto: string; opciones: string[] }[];
}

// [TABULACION]
export interface ResultadosEncuesta {
  id: string;
  titulo: string;
  total_votos: number;
  preguntas: { id: string; texto: string; conteo: Record<string, number> }[];
}

// [HUELLA DIGITAL] senales que acompanian la huella
export interface SenalesCliente {
  canvas: boolean;
  webgl: boolean;
  webdriver: boolean;
  zonaHoraria?: string;
}

// [TOKEN DE VOTO]
export interface TokenVoto {
  token: string;
  venceEn: string;
}

export interface RespuestaVoto {
  ok: true;
  comprobante: string;
}

export interface RespuestaVotoEnviada {
  pregunta_id: string;
  opcion: string;
}

// [AUDITORIA]
export type ResultadoAuditoria = 'ok' | 'rechazado' | 'error';

export interface RegistroAuditoria {
  id: string;
  created_at: string;
  accion: string;
  entidad: string | null;
  entidad_id: string | null;
  actor: string;
  actor_id: string | null;
  resultado: ResultadoAuditoria;
  detalle: Record<string, unknown>;
  correlation_id: string | null;
  hash: string;
}

export interface FiltroAuditoria {
  accion?: string;
  resultado?: ResultadoAuditoria;
  limite?: number;
}

export interface VerificacionAuditoria {
  integra: boolean;
  registrosRevisados: number;
  primerRegistroRoto: string | null;
  motivo: string | null;
}

// [ERRORES] forma de todo error que responde el backend
export interface ErrorApi {
  error: string;
  codigo: string;
  correlationId: string | null;
  detalles?: { campo: string; mensaje: string }[];
}

// [ESTADO CARGA] estados explicitos de cualquier peticion en las tiendas Pinia
export type EstadoCarga = 'inactivo' | 'cargando' | 'listo' | 'error';
