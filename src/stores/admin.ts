// =====================================================================
// [TIENDA PINIA] Panel de administracion: encuestas, resultados y auditoria
// Estado normalizado (porId + ids) y estado de carga/error por seccion.
// =====================================================================
import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { apiAdmin } from '../services/api';
import { codigoError, mensajeError } from '../services/http';
import type {
  EncuestaAdmin,
  EstadoCarga,
  FiltroAuditoria,
  NuevaEncuesta,
  RegistroAuditoria,
  ResultadosEncuesta,
  VerificacionAuditoria,
} from '../types/api';

export type ResultadoAccion = 'ok' | 'conflicto' | 'error';

export const useAdminStore = defineStore('admin', () => {
  // ----- encuestas (normalizadas) -----
  const porId = ref<Record<string, EncuestaAdmin>>({});
  const ids = ref<string[]>([]);
  const estadoEncuestas = ref<EstadoCarga>('inactivo');
  // [ESTADO CARGA] ids de encuestas con una accion en curso (para deshabilitar sus botones)
  const enProceso = ref<Record<string, boolean>>({});

  // ----- resultados (cache por encuesta) -----
  const resultadosPorId = ref<Record<string, ResultadosEncuesta>>({});
  const resultadoVisible = ref<string | null>(null);
  const estadoResultados = ref<EstadoCarga>('inactivo');

  // ----- auditoria -----
  const auditoria = ref<RegistroAuditoria[]>([]);
  const filtroAuditoria = ref<FiltroAuditoria>({ limite: 100 });
  const estadoAuditoria = ref<EstadoCarga>('inactivo');
  const verificacion = ref<VerificacionAuditoria | null>(null);
  const estadoVerificacion = ref<EstadoCarga>('inactivo');

  // [MENSAJE ERROR] y avisos generales del panel
  const error = ref<string | null>(null);
  const aviso = ref<string | null>(null);

  const encuestas = computed(() => ids.value.flatMap((id) => porId.value[id] ?? []));
  const totalActivas = computed(() => encuestas.value.filter((e) => e.activa).length);
  const resultadosActuales = computed(() =>
    resultadoVisible.value ? (resultadosPorId.value[resultadoVisible.value] ?? null) : null,
  );

  const guardar = (e: EncuestaAdmin): void => {
    porId.value[e.id] = e;
  };

  const fallo = (e: unknown): void => {
    error.value = mensajeError(e);
  };

  // [BASE DE DATOS] lista de encuestas del admin (o todas, segun su rol)
  const cargarEncuestas = async (): Promise<void> => {
    estadoEncuestas.value = 'cargando';
    error.value = null;
    try {
      const lista = await apiAdmin.listarEncuestas();
      porId.value = {};
      lista.forEach(guardar);
      ids.value = lista.map((e) => e.id);
      estadoEncuestas.value = 'listo';
    } catch (e) {
      fallo(e);
      estadoEncuestas.value = 'error';
    }
  };

  // [BOTON PUBLICAR ENCUESTA]
  const crear = async (datos: NuevaEncuesta): Promise<boolean> => {
    error.value = null;
    try {
      const creada = await apiAdmin.crearEncuesta(datos);
      guardar(creada);
      ids.value = [creada.id, ...ids.value];
      aviso.value = `Encuesta "${creada.titulo}" publicada`;
      return true;
    } catch (e) {
      fallo(e);
      return false;
    }
  };

  // ---------------------------------------------------------------------
  // [BOTON ABRIR CERRAR ENCUESTA] [BLOQUEO OPTIMISTA]
  // Si otro admin la cambio primero (409), se recarga la version actual y se
  // avisa para que el admin decida de nuevo (resolucion guiada del conflicto).
  // ---------------------------------------------------------------------
  const alternarEstado = async (id: string): Promise<ResultadoAccion> => {
    const actual = porId.value[id];
    if (!actual) return 'error';
    error.value = null;
    enProceso.value[id] = true;
    try {
      guardar(await apiAdmin.cambiarEstado(id, !actual.activa, actual.version));
      return 'ok';
    } catch (e) {
      if (codigoError(e) === 'CONFLICTO_VERSION') {
        await cargarEncuestas();
        const nueva = porId.value[id];
        aviso.value = `Otro administrador modifico "${actual.titulo}" mientras la veias. Ahora esta ${
          nueva?.activa ? 'ABIERTA' : 'CERRADA'
        }. Revisa y vuelve a intentarlo si hace falta.`;
        return 'conflicto';
      }
      fallo(e);
      return 'error';
    } finally {
      enProceso.value[id] = false;
    }
  };

  // [BOTON ELIMINAR ENCUESTA] eliminacion optimista: se quita de la vista y, si falla, se restaura
  const eliminar = async (id: string): Promise<boolean> => {
    const respaldoIds = [...ids.value];
    const respaldo = porId.value[id];
    error.value = null;
    ids.value = ids.value.filter((x) => x !== id);
    try {
      await apiAdmin.eliminarEncuesta(id);
      delete porId.value[id];
      delete resultadosPorId.value[id];
      if (resultadoVisible.value === id) resultadoVisible.value = null;
      return true;
    } catch (e) {
      ids.value = respaldoIds;
      if (respaldo) guardar(respaldo);
      fallo(e);
      return false;
    }
  };

  // [BOTON RESULTADOS] [TABULACION]
  const verResultados = async (id: string): Promise<void> => {
    resultadoVisible.value = id;
    estadoResultados.value = 'cargando';
    error.value = null;
    try {
      resultadosPorId.value[id] = await apiAdmin.resultados(id);
      estadoResultados.value = 'listo';
    } catch (e) {
      fallo(e);
      estadoResultados.value = 'error';
    }
  };

  const cerrarResultados = (): void => {
    resultadoVisible.value = null;
  };

  // [AUDITORIA]
  const cargarAuditoria = async (filtro?: FiltroAuditoria): Promise<void> => {
    if (filtro) filtroAuditoria.value = filtro;
    estadoAuditoria.value = 'cargando';
    try {
      auditoria.value = await apiAdmin.auditoria(filtroAuditoria.value);
      estadoAuditoria.value = 'listo';
    } catch (e) {
      fallo(e);
      estadoAuditoria.value = 'error';
    }
  };

  // [BOTON VERIFICAR AUDITORIA]
  const verificarAuditoria = async (): Promise<void> => {
    estadoVerificacion.value = 'cargando';
    try {
      verificacion.value = await apiAdmin.verificarAuditoria();
      estadoVerificacion.value = 'listo';
    } catch (e) {
      fallo(e);
      estadoVerificacion.value = 'error';
    }
  };

  // [BOTON CERRAR SESION] al salir se borra todo lo del panel
  const reiniciar = (): void => {
    porId.value = {};
    ids.value = [];
    resultadosPorId.value = {};
    resultadoVisible.value = null;
    auditoria.value = [];
    verificacion.value = null;
    error.value = null;
    aviso.value = null;
    estadoEncuestas.value = 'inactivo';
    estadoAuditoria.value = 'inactivo';
  };

  return {
    porId,
    encuestas,
    totalActivas,
    estadoEncuestas,
    enProceso,
    resultadosActuales,
    estadoResultados,
    auditoria,
    filtroAuditoria,
    estadoAuditoria,
    verificacion,
    estadoVerificacion,
    error,
    aviso,
    cargarEncuestas,
    crear,
    alternarEstado,
    eliminar,
    verResultados,
    cerrarResultados,
    cargarAuditoria,
    verificarAuditoria,
    reiniciar,
  };
});
