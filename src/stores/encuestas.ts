// =====================================================================
// [TIENDA PINIA] [CACHE] Encuestas publicas (vista del votante)
//
// QUE HACE: guarda las encuestas activas que ve el votante y evita pedirlas de mas.
// Estado NORMALIZADO: porId (diccionario) + ids (orden). Asi una encuesta
// existe una sola vez aunque se cargue desde la lista o desde su detalle.
// COMO FUNCIONA:
//   1) cargarLista pide /encuestas y guarda cada encuesta en porId.
//   2) [CACHE] la lista se reutiliza durante 30 s (TTL_CACHE_MS) antes de volver a pedirla.
//   3) cargarDetalle reutiliza porId si la encuesta ya esta.
// QUIEN LO USA: src/views/EncuestasView.vue y src/views/VotarView.vue.
// SI QUIERES CAMBIAR ALGO:
//   - Para cambiar el tiempo de cache -> edita TTL_CACHE_MS (aqui).
//   - Para traer un dato nuevo de la encuesta -> campo en src/types/api.ts (EncuestaPublica),
//     y en el backend el select/respuesta (backend/src/controllers/ y repositories/); la vista lo muestra.
//   - Para una llamada nueva -> services/api.ts (apiVotante) + backend/src/routes/index.ts.
// =====================================================================
import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { apiVotante } from '../services/api';
import { mensajeError } from '../services/http';
import type { EncuestaPublica, EstadoCarga } from '../types/api';

/**
 * [CACHE] TTL_CACHE_MS: milisegundos que la lista de encuestas se considera fresca (30 s).
 * SI QUIERES CAMBIAR: el tiempo de cache -> edita este numero (ej: 60_000 = 1 minuto;
 * 0 desactiva la cache de la lista). Para forzar recarga puntual usa cargarLista({ forzar: true }).
 */
const TTL_CACHE_MS = 30_000;

/**
 * [TIENDA PINIA] useEncuestasStore: encuestas publicas que ve el votante.
 * Estado: porId (diccionario), ids (orden), estadoLista, estadoDetalle, error, cargadoEn.
 * Getter: lista (encuestas en el orden de `ids`).
 * Acciones: cargarLista, cargarDetalle, invalidar.
 * QUIEN LO USA: src/views/EncuestasView.vue y src/views/VotarView.vue.
 * SI QUIERES CAMBIAR: que datos trae -> services/api.ts (apiVotante) y src/types/api.ts (EncuestaPublica).
 */
export const useEncuestasStore = defineStore('encuestas', () => {
  const porId = ref<Record<string, EncuestaPublica>>({});
  const ids = ref<string[]>([]);
  // [ESTADO CARGA] de la lista y de cada detalle por separado
  const estadoLista = ref<EstadoCarga>('inactivo');
  const estadoDetalle = ref<Record<string, EstadoCarga>>({});
  const error = ref<string | null>(null);
  const cargadoEn = ref<number | null>(null);

  /** [TIENDA PINIA] lista (getter): encuestas en orden. `flatMap` descarta ids que no esten en porId. */
  const lista = computed(() => ids.value.flatMap((id) => porId.value[id] ?? []));

  /** [TIENDA PINIA] guardar: inserta/actualiza una encuesta en porId (una sola copia por id). */
  const guardar = (encuesta: EncuestaPublica): void => {
    porId.value[encuesta.id] = encuesta;
  };

  /**
   * [BASE DE DATOS] [CACHE] cargarLista: trae las encuestas activas (usa la cache si es reciente).
   * COMO FUNCIONA: 1) si no se fuerza y cargadoEn es menor a TTL_CACHE_MS, no hace nada.
   * 2) estadoLista='cargando'. 3) apiVotante.listarEncuestas() y guarda cada una.
   * 4) ids toma el orden del servidor; cargadoEn=ahora; estadoLista='listo'.
   * RECIBE: { forzar?: boolean }. DEVUELVE: Promise<void>.
   * ERRORES: no lanza; deja error (mensajeError) y estadoLista='error'.
   * SI QUIERES CAMBIAR: el endpoint -> services/api.ts (apiVotante.listarEncuestas).
   */
  const cargarLista = async ({ forzar = false } = {}): Promise<void> => {
    if (!forzar && cargadoEn.value && Date.now() - cargadoEn.value < TTL_CACHE_MS) return;
    estadoLista.value = 'cargando';
    error.value = null;
    try {
      const encuestas = await apiVotante.listarEncuestas();
      encuestas.forEach(guardar);
      ids.value = encuestas.map((e) => e.id);
      cargadoEn.value = Date.now();
      estadoLista.value = 'listo';
    } catch (e) {
      error.value = mensajeError(e);
      estadoLista.value = 'error';
    }
  };

  /**
   * [BASE DE DATOS] [CACHE] cargarDetalle: una encuesta; si ya esta en porId no se vuelve a pedir.
   * COMO FUNCIONA: 1) si esta en porId, la devuelve. 2) si no, apiVotante.obtenerEncuesta(id).
   * RECIBE: id. DEVUELVE: la encuesta o null si fallo (deja error y estadoDetalle[id]='error').
   */
  const cargarDetalle = async (id: string): Promise<EncuestaPublica | null> => {
    const enCache = porId.value[id];
    if (enCache) return enCache;
    estadoDetalle.value[id] = 'cargando';
    error.value = null;
    try {
      const encuesta = await apiVotante.obtenerEncuesta(id);
      guardar(encuesta);
      estadoDetalle.value[id] = 'listo';
      return encuesta;
    } catch (e) {
      error.value = mensajeError(e);
      estadoDetalle.value[id] = 'error';
      return null;
    }
  };

  /** [CACHE] invalidar: marca la lista como vencida; la proxima cargarLista() vuelve a pedirla (util tras publicar o votar). */
  const invalidar = (): void => {
    cargadoEn.value = null;
  };

  return { porId, ids, lista, estadoLista, estadoDetalle, error, cargarLista, cargarDetalle, invalidar };
});
