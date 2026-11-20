// =====================================================================
// [TIENDA PINIA] [ANTI-FRAUDE] [HUELLA DIGITAL] Votante: huella del dispositivo y votos hechos
//
// QUE HACE: envia el voto (huella + token de un solo uso) y recuerda en que encuestas ya voto este navegador.
// [TIENDA PINIA] persistencia selectiva: SOLO "votadas" (encuesta -> comprobante)
// se guarda en localStorage, para mostrar "ya votaste" sin preguntar al servidor.
// La regla real de un-voto-por-dispositivo la aplica el backend.
// COMO FUNCIONA:
//   1) enviarVoto calcula la huella, pide token y vota (3 pasos).
//   2) un watch guarda `votadas` en localStorage con guardarPersistido.
//   3) al crear la tienda, leerPersistido restaura `votadas` validando su forma.
// QUIEN LO USA: src/views/VotarView.vue (y EncuestasView.vue para el aviso de "ya votaste").
// SI QUIERES CAMBIAR ALGO:
//   - Para cambiar que se persiste en localStorage -> edita VotoRegistrado, CLAVE_PERSISTENCIA,
//     esMapaVotadas y el watch (aqui) y, si hace falta, src/utils/persistencia.ts.
//   - Para agregar una senal a la huella -> src/services/huella.ts (+ backend src/domain/antifraude.ts y schemas).
//   - Para cambiar el flujo del voto -> enviarVoto (aqui), services/api.ts (apiVotante)
//     y backend/src/routes/index.ts.
// =====================================================================
import { defineStore } from 'pinia';
import { ref, watch } from 'vue';
import { apiVotante } from '../services/api';
import { calcularHuella } from '../services/huella';
import { codigoError, mensajeError } from '../services/http';
import type { EstadoCarga, RespuestaVotoEnviada } from '../types/api';
import { guardarPersistido, leerPersistido } from '../utils/persistencia';

/** [TIENDA PINIA] VotoRegistrado: lo que se recuerda de un voto ya hecho (comprobante vacio si solo se supo por el servidor). */
interface VotoRegistrado {
  comprobante: string;
  fecha: string;
}

/**
 * [TIENDA PINIA] CLAVE_PERSISTENCIA: clave de localStorage donde se guarda `votadas`.
 * SI QUIERES CAMBIAR: la clave -> edita aqui (los votos ya guardados con la clave vieja se pierden).
 */
const CLAVE_PERSISTENCIA = 'antifraude:votadas';

/**
 * [TIENDA PINIA] esMapaVotadas: type guard; valida que lo leido de localStorage tenga la forma
 * Record<encuestaId, { comprobante: string, fecha }>. Si fue manipulado, se descarta.
 */
const esMapaVotadas = (dato: unknown): dato is Record<string, VotoRegistrado> =>
  typeof dato === 'object' &&
  dato !== null &&
  Object.values(dato).every(
    (v: unknown) =>
      typeof v === 'object' && v !== null && 'comprobante' in v && typeof v.comprobante === 'string' && 'fecha' in v,
  );

/**
 * [TIENDA PINIA] [ANTI-FRAUDE] useVotanteStore: votos hechos por este navegador y envio del voto.
 * Estado: votadas (persistido), estadoEnvio, error. Acciones: yaVoto, enviarVoto, reiniciarEnvio.
 * QUIEN LO USA: src/views/VotarView.vue y src/views/EncuestasView.vue (para mostrar "ya votaste").
 * SI QUIERES CAMBIAR: que se guarda en localStorage -> VotoRegistrado, CLAVE_PERSISTENCIA,
 * esMapaVotadas y el watch de abajo (todo en este archivo); la logica de localStorage esta en src/utils/persistencia.ts.
 */
export const useVotanteStore = defineStore('votante', () => {
  const votadas = ref<Record<string, VotoRegistrado>>(leerPersistido(CLAVE_PERSISTENCIA, esMapaVotadas, {}));
  // [ESTADO CARGA] estado del envio del voto
  const estadoEnvio = ref<EstadoCarga>('inactivo');
  const error = ref<string | null>(null);

  // [TIENDA PINIA] persistencia selectiva: cada cambio de "votadas" se guarda
  watch(votadas, (valor) => guardarPersistido(CLAVE_PERSISTENCIA, valor), { deep: true });

  /** [TIENDA PINIA] yaVoto: true si este navegador ya voto esa encuesta (solo para la interfaz; el backend es quien decide). */
  const yaVoto = (encuestaId: string): boolean => encuestaId in votadas.value;

  // -------------------------------------------------------------------
  // [BOTON ENVIAR VOTO] flujo completo:
  //   1. [HUELLA DIGITAL] calcula la huella del dispositivo
  //   2. [TOKEN DE VOTO] pide un token de un solo uso
  //   3. envia el voto con ese token
  // -------------------------------------------------------------------
  /**
   * [BOTON ENVIAR VOTO] enviarVoto: ejecuta los 3 pasos del voto seguro (ver arriba).
   * COMO FUNCIONA: 1) calcularHuella() (services/huella.ts). 2) apiVotante.solicitarToken(id, huella, senales).
   * 3) apiVotante.votar(id, token, huella, respuestas). 4) guarda el comprobante en `votadas` (se persiste solo).
   * RECIBE: encuestaId, respuestas (RespuestaVotoEnviada[]). DEVUELVE: true si se registro, false si fallo.
   * ERRORES: no lanza; deja `error` (mensajeError) y estadoEnvio='error'. Si el codigo es YA_VOTO
   * tambien marca la encuesta como votada localmente.
   * SI QUIERES CAMBIAR: los pasos del voto -> services/api.ts (apiVotante) y backend/src/routes/index.ts.
   */
  const enviarVoto = async (encuestaId: string, respuestas: RespuestaVotoEnviada[]): Promise<boolean> => {
    estadoEnvio.value = 'cargando';
    error.value = null;
    try {
      const { huella, senales } = await calcularHuella();
      const { token } = await apiVotante.solicitarToken(encuestaId, huella, senales);
      const { comprobante } = await apiVotante.votar(encuestaId, token, huella, respuestas);
      votadas.value[encuestaId] = { comprobante, fecha: new Date().toISOString() };
      estadoEnvio.value = 'listo';
      return true;
    } catch (e) {
      // [ANTI-FRAUDE] si el servidor dice que ya voto, se recuerda localmente
      if (codigoError(e) === 'YA_VOTO')
        votadas.value[encuestaId] ??= { comprobante: '', fecha: new Date().toISOString() };
      error.value = mensajeError(e);
      estadoEnvio.value = 'error';
      return false;
    }
  };

  /** [ESTADO CARGA] reiniciarEnvio: vuelve el envio a 'inactivo' y limpia el error (al abrir otra encuesta). */
  const reiniciarEnvio = (): void => {
    estadoEnvio.value = 'inactivo';
    error.value = null;
  };

  return { votadas, estadoEnvio, error, yaVoto, enviarVoto, reiniciarEnvio };
});
