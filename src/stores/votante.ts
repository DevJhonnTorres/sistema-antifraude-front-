// =====================================================================
// [TIENDA PINIA] [ANTI-FRAUDE] Votante: huella del dispositivo y votos hechos
// [TIENDA PINIA] persistencia selectiva: SOLO "votadas" (encuesta -> comprobante)
// se guarda en localStorage, para mostrar "ya votaste" sin preguntar al servidor.
// La regla real de un-voto-por-dispositivo la aplica el backend.
// =====================================================================
import { defineStore } from 'pinia';
import { ref, watch } from 'vue';
import { apiVotante } from '../services/api';
import { calcularHuella } from '../services/huella';
import { codigoError, mensajeError } from '../services/http';
import type { EstadoCarga, RespuestaVotoEnviada } from '../types/api';
import { guardarPersistido, leerPersistido } from '../utils/persistencia';

interface VotoRegistrado {
  comprobante: string;
  fecha: string;
}

const CLAVE_PERSISTENCIA = 'antifraude:votadas';

const esMapaVotadas = (dato: unknown): dato is Record<string, VotoRegistrado> =>
  typeof dato === 'object' &&
  dato !== null &&
  Object.values(dato).every(
    (v: unknown) =>
      typeof v === 'object' && v !== null && 'comprobante' in v && typeof v.comprobante === 'string' && 'fecha' in v,
  );

export const useVotanteStore = defineStore('votante', () => {
  const votadas = ref<Record<string, VotoRegistrado>>(leerPersistido(CLAVE_PERSISTENCIA, esMapaVotadas, {}));
  // [ESTADO CARGA] estado del envio del voto
  const estadoEnvio = ref<EstadoCarga>('inactivo');
  const error = ref<string | null>(null);

  // [TIENDA PINIA] persistencia selectiva: cada cambio de "votadas" se guarda
  watch(votadas, (valor) => guardarPersistido(CLAVE_PERSISTENCIA, valor), { deep: true });

  const yaVoto = (encuestaId: string): boolean => encuestaId in votadas.value;

  // -------------------------------------------------------------------
  // [BOTON ENVIAR VOTO] flujo completo:
  //   1. [HUELLA DIGITAL] calcula la huella del dispositivo
  //   2. [TOKEN DE VOTO] pide un token de un solo uso
  //   3. envia el voto con ese token
  // -------------------------------------------------------------------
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

  const reiniciarEnvio = (): void => {
    estadoEnvio.value = 'inactivo';
    error.value = null;
  };

  return { votadas, estadoEnvio, error, yaVoto, enviarVoto, reiniciarEnvio };
});
