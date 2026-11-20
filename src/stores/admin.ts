// =====================================================================
// [TIENDA PINIA] [AUDITORIA] Panel de administracion: encuestas, resultados y auditoria
//
// QUE HACE: guarda y gestiona los datos que ve el admin (encuestas, resultados, registros de auditoria).
// Estado normalizado (porId + ids) y estado de carga/error por seccion.
// COMO FUNCIONA:
//   1) cada accion pone su EstadoCarga en 'cargando', llama a apiAdmin y deja 'listo' o 'error'.
//   2) los errores se traducen con mensajeError y se muestran en `error`; los avisos en `aviso`.
//   3) alternarEstado usa [BLOQUEO OPTIMISTA] (version) y eliminar usa borrado optimista con rollback.
// QUIEN LO USA: src/views/AdminView.vue y los componentes del panel (tabla de encuestas, resultados, auditoria).
// SI QUIERES CAMBIAR ALGO:
//   - Para agregar una accion nueva -> services/api.ts (apiAdmin), src/types/api.ts, accion aqui
//     (+ `return`), la vista, y el endpoint en backend/src/routes/index.ts.
//   - Para cambiar el filtro de auditoria por defecto -> filtroAuditoria (aqui).
//   - Para cambiar los avisos -> texto de `aviso` en crear/alternarEstado (aqui).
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

/** [BLOQUEO OPTIMISTA] ResultadoAccion: resultado de alternarEstado: 'ok', 'conflicto' (otro admin se adelanto, 409) o 'error'. */
export type ResultadoAccion = 'ok' | 'conflicto' | 'error';

/**
 * [TIENDA PINIA] useAdminStore: estado del panel de administracion.
 * Estado: porId/ids (encuestas), enProceso, resultadosPorId/resultadoVisible, auditoria, verificacion,
 *   estados de carga por seccion (estadoEncuestas, estadoResultados, estadoAuditoria, estadoVerificacion), error, aviso.
 * Getters: encuestas, totalActivas, resultadosActuales.
 * Acciones: cargarEncuestas, crear, alternarEstado, eliminar, verResultados, cerrarResultados,
 *   cargarAuditoria, verificarAuditoria, reiniciar.
 * QUIEN LO USA: src/views/AdminView.vue y los componentes del panel (src/components).
 * SI QUIERES CAMBIAR: para AGREGAR UNA ACCION NUEVA del admin -> funcion en services/api.ts (apiAdmin),
 *   tipos en src/types/api.ts, accion aqui (agregala tambien al `return` del final) y usala en AdminView;
 *   el endpoint va en backend/src/routes/index.ts.
 */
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

  /** [TIENDA PINIA] encuestas (getter): lista de encuestas del admin en el orden de `ids`. */
  const encuestas = computed(() => ids.value.flatMap((id) => porId.value[id] ?? []));
  /** [METRICAS] totalActivas (getter): cuantas encuestas estan abiertas (activa = true). */
  const totalActivas = computed(() => encuestas.value.filter((e) => e.activa).length);
  /** [RESULTADOS] resultadosActuales (getter): resultados de la encuesta visible, o null si no hay ninguna abierta. */
  const resultadosActuales = computed(() =>
    resultadoVisible.value ? (resultadosPorId.value[resultadoVisible.value] ?? null) : null,
  );

  /** [TIENDA PINIA] guardar: inserta/actualiza una encuesta en porId. */
  const guardar = (e: EncuestaAdmin): void => {
    porId.value[e.id] = e;
  };

  /** [MENSAJE ERROR] fallo: traduce cualquier error con mensajeError() y lo deja en `error` para mostrarlo. */
  const fallo = (e: unknown): void => {
    error.value = mensajeError(e);
  };

  /**
   * [BASE DE DATOS] cargarEncuestas: lista de encuestas del admin (o todas, segun su rol: ver permiso 'encuestas:todas').
   * COMO FUNCIONA: 1) estadoEncuestas='cargando'. 2) apiAdmin.listarEncuestas(). 3) reemplaza porId e ids.
   * DEVUELVE: Promise<void>. ERRORES: no lanza; deja error y estadoEncuestas='error'.
   */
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

  /**
   * [BOTON PUBLICAR ENCUESTA] crear: publica una encuesta nueva.
   * COMO FUNCIONA: 1) apiAdmin.crearEncuesta(datos). 2) la guarda y la pone primera en `ids`. 3) deja un aviso.
   * RECIBE: NuevaEncuesta. DEVUELVE: true si se creo, false si fallo (error visible en `error`).
   * SI QUIERES CAMBIAR: los campos de la encuesta -> NuevaEncuesta en src/types/api.ts,
   * el formulario en src/components y el schema del backend (backend/src/schemas/index.ts).
   */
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
  /**
   * [BOTON ABRIR CERRAR ENCUESTA] [BLOQUEO OPTIMISTA] alternarEstado: abre o cierra una encuesta.
   * COMO FUNCIONA: 1) manda !activa junto con la `version` que el admin veia. 2) si el backend responde
   * CONFLICTO_VERSION se recarga la lista y se avisa. 3) enProceso[id] deshabilita sus botones mientras tanto.
   * RECIBE: id. DEVUELVE: 'ok' | 'conflicto' | 'error' (ResultadoAccion).
   * SI QUIERES CAMBIAR: el texto del aviso -> aqui; la regla de version -> backend (repositories de encuestas).
   */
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

  /**
   * [BOTON ELIMINAR ENCUESTA] eliminar: eliminacion optimista: se quita de la vista y, si falla, se restaura.
   * COMO FUNCIONA: 1) respalda ids y la encuesta. 2) la quita de `ids`. 3) apiAdmin.eliminarEncuesta.
   * 4) exito: limpia porId y resultados; fallo: restaura el respaldo.
   * RECIBE: id. DEVUELVE: true si se elimino, false si fallo.
   */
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

  /**
   * [BOTON RESULTADOS] [TABULACION] verResultados: pide y muestra los resultados de una encuesta.
   * COMO FUNCIONA: 1) resultadoVisible=id. 2) apiAdmin.resultados(id) y lo guarda en resultadosPorId.
   * RECIBE: id. DEVUELVE: Promise<void>. ERRORES: no lanza; deja error y estadoResultados='error'.
   */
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

  /** [BOTON CERRAR RESULTADOS] cerrarResultados: oculta el panel de resultados (conserva la cache por id). */
  const cerrarResultados = (): void => {
    resultadoVisible.value = null;
  };

  /**
   * [AUDITORIA] [FILTROS AUDITORIA] cargarAuditoria: trae los registros de auditoria con el filtro actual.
   * RECIBE: filtro opcional (FiltroAuditoria: accion, resultado, limite); si viene, reemplaza el filtro guardado
   * (por defecto limite 100). DEVUELVE: Promise<void>. ERRORES: no lanza; estadoAuditoria='error'.
   * SI QUIERES CAMBIAR: el limite por defecto -> `filtroAuditoria` al inicio de la tienda.
   */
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

  /**
   * [BOTON VERIFICAR AUDITORIA] verificarAuditoria: pide al backend revisar la cadena de hashes de la auditoria.
   * DEVUELVE: Promise<void>; el resultado queda en `verificacion` (integra, registrosRevisados, primerRegistroRoto, motivo).
   */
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

  /**
   * [BOTON CERRAR SESION] reiniciar: al salir se borra todo lo del panel (para no dejar datos de otro admin en memoria).
   * SI QUIERES CAMBIAR: si agregas un estado nuevo a la tienda, reinicialo tambien aqui.
   */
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
