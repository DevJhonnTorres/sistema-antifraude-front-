// =====================================================================
// [TIENDA PINIA] Encuestas publicas (vista del votante)
// Estado NORMALIZADO: porId (diccionario) + ids (orden). Asi una encuesta
// existe una sola vez aunque se cargue desde la lista o desde su detalle.
// [CACHE] la lista se reutiliza durante 30 s antes de volver a pedirla.
// =====================================================================
import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { apiVotante } from '../services/api';
import { mensajeError } from '../services/http';
import type { EncuestaPublica, EstadoCarga } from '../types/api';

const TTL_CACHE_MS = 30_000;

export const useEncuestasStore = defineStore('encuestas', () => {
  const porId = ref<Record<string, EncuestaPublica>>({});
  const ids = ref<string[]>([]);
  // [ESTADO CARGA] de la lista y de cada detalle por separado
  const estadoLista = ref<EstadoCarga>('inactivo');
  const estadoDetalle = ref<Record<string, EstadoCarga>>({});
  const error = ref<string | null>(null);
  const cargadoEn = ref<number | null>(null);

  const lista = computed(() => ids.value.flatMap((id) => porId.value[id] ?? []));

  const guardar = (encuesta: EncuestaPublica): void => {
    porId.value[encuesta.id] = encuesta;
  };

  // [BASE DE DATOS] trae las encuestas activas (usa la cache si es reciente)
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

  // [BASE DE DATOS] una encuesta: si ya esta en la cache no se vuelve a pedir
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

  const invalidar = (): void => {
    cargadoEn.value = null;
  };

  return { porId, ids, lista, estadoLista, estadoDetalle, error, cargarLista, cargarDetalle, invalidar };
});
