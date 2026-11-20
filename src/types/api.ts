// =====================================================================
// [TIPOS] Contratos de la API (deben coincidir con el backend)
//
// QUE HACE: define la forma de cada dato que viaja entre frontend y backend.
// Ningun dato de la red se usa sin pasar por uno de estos tipos.
// COMO FUNCIONA: 1) services/api.ts tipa cada respuesta con estas interfaces.
//   2) las tiendas y vistas las reutilizan. 3) el backend valida con zod
//   (backend/src/schemas/index.ts) y define su propia version en backend/src/domain/tipos.ts.
// QUIEN LO USA: casi todo el frontend (services, stores, utils/permisos.ts, views, components).
// SI QUIERES CAMBIAR ALGO:
//   - Para agregar o cambiar un campo -> edita la interfaz aqui y TAMBIEN el backend
//     (controlador/repositorio y backend/src/schemas/index.ts si es dato de entrada); luego la tienda/vista que lo muestra.
//   - Para agregar una llamada nueva a la API -> tipo aqui + funcion en services/api.ts +
//     accion en la tienda + endpoint en backend/src/routes/index.ts.
//   - Para agregar un rol -> Rol (aqui) + src/utils/permisos.ts + backend/src/domain/permisos.ts.
// =====================================================================

// [ROLES Y PERMISOS]
/** [ROLES Y PERMISOS] Rol: roles validos del sistema. Para agregar un rol -> aqui, utils/permisos.ts (PERMISOS_POR_ROL y NOMBRE_ROL) y backend/src/domain/permisos.ts. */
export type Rol = 'superadmin' | 'admin' | 'auditor';

/** [AUTENTICACION] AdminPublico: datos del admin que el backend expone (sin clave). */
export interface AdminPublico {
  id: string;
  email: string;
  nombre: string;
  rol: Rol;
}

// [AUTENTICACION] respuesta de /auth/login y /auth/refresh
/** [AUTENTICACION] RespuestaSesion: lo que devuelven /auth/login y /auth/refresh. */
export interface RespuestaSesion {
  accessToken: string;
  expiraEn: number; // milisegundos epoch
  admin: AdminPublico;
}

/** [TIPOS] PreguntaPublica: una pregunta con sus opciones y su orden. */
export interface PreguntaPublica {
  id: string;
  texto: string;
  opciones: string[];
  orden: number;
}

// [TIPOS] encuesta vista por el votante
/** [TIPOS] EncuestaPublica: encuesta sin datos internos. */
export interface EncuestaPublica {
  id: string;
  titulo: string;
  descripcion: string;
  created_at: string;
  preguntas: PreguntaPublica[];
}

// [TIPOS] encuesta vista por el admin
/** [TIPOS] [BLOQUEO OPTIMISTA] EncuestaAdmin: encuesta con datos de gestion; `version` se manda al cambiar estado. */
export interface EncuestaAdmin extends EncuestaPublica {
  activa: boolean;
  creado_por: string | null;
  redes_permitidas: string[];
  total_votos: number;
  version: number; // [BLOQUEO OPTIMISTA]
  updated_at: string;
}

/** [FORMULARIO ENCUESTA] NuevaEncuesta: cuerpo de POST /admin/encuestas. Si agregas un campo -> aqui, el formulario (src/components), apiAdmin.crearEncuesta y el schema del backend (backend/src/schemas/index.ts). */
export interface NuevaEncuesta {
  titulo: string;
  nombre: string; // [CAMPO NOMBRE] entre 3 y 15 caracteres
  descripcion: string;
  redes_permitidas: string[];
  preguntas: { texto: string; opciones: string[] }[];
}

// [TABULACION]
/** [RESULTADOS] ResultadosEncuesta: conteo de votos por opcion de cada pregunta. */
export interface ResultadosEncuesta {
  id: string;
  titulo: string;
  total_votos: number;
  preguntas: { id: string; texto: string; conteo: Record<string, number> }[];
}

// [HUELLA DIGITAL] senales que acompanian la huella
/** [HUELLA DIGITAL] [ANTI-FRAUDE] SenalesCliente: banderas que el navegador reporta junto a la huella. Para agregar una senal -> aqui, services/huella.ts, backend/src/domain/antifraude.ts y backend/src/schemas/index.ts. */
export interface SenalesCliente {
  canvas: boolean;
  webgl: boolean;
  webdriver: boolean;
  zonaHoraria?: string;
}

// [TOKEN DE VOTO]
/** [TOKEN DE VOTO] TokenVoto: token de un solo uso para votar y su fecha de vencimiento. */
export interface TokenVoto {
  token: string;
  venceEn: string;
}

/** [TOKEN DE VOTO] RespuestaVoto: confirmacion del voto con el comprobante. */
export interface RespuestaVoto {
  ok: true;
  comprobante: string;
}

/** [FORMULARIO VOTO] RespuestaVotoEnviada: la opcion elegida para una pregunta (se envia en apiVotante.votar). */
export interface RespuestaVotoEnviada {
  pregunta_id: string;
  opcion: string;
}

// [AUDITORIA]
/** [AUDITORIA] ResultadoAuditoria: resultado de la accion auditada. */
export type ResultadoAuditoria = 'ok' | 'rechazado' | 'error';

/** [TABLA AUDITORIA] RegistroAuditoria: una fila de la auditoria; `hash` es parte de la cadena verificable. */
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

/** [FILTROS AUDITORIA] FiltroAuditoria: parametros opcionales de GET /admin/auditoria. */
export interface FiltroAuditoria {
  accion?: string;
  resultado?: ResultadoAuditoria;
  limite?: number;
}

/** [BOTON VERIFICAR AUDITORIA] VerificacionAuditoria: resultado de revisar la cadena de hashes. */
export interface VerificacionAuditoria {
  integra: boolean;
  registrosRevisados: number;
  primerRegistroRoto: string | null;
  motivo: string | null;
}

// [ERRORES] forma de todo error que responde el backend
/** [ERRORES] ErrorApi: forma de todo error del backend (la lee services/http.ts: mensajeError y codigoError). */
export interface ErrorApi {
  error: string;
  codigo: string;
  correlationId: string | null;
  detalles?: { campo: string; mensaje: string }[];
}

// [ESTADO CARGA] estados explicitos de cualquier peticion en las tiendas Pinia
/** [ESTADO CARGA] EstadoCarga: ciclo de vida de una peticion (inactivo -> cargando -> listo | error); lo usan las tiendas y las vistas para mostrar [CARGANDO] o [MENSAJE ERROR]. */
export type EstadoCarga = 'inactivo' | 'cargando' | 'listo' | 'error';
