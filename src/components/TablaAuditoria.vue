<script setup lang="ts">
// =====================================================================
// [TABLA AUDITORIA] [COMPONENTE] Bitacora de seguridad + verificacion de integridad
// QUE HACE: lista los registros de auditoria (votos, tokens, logins, cambios de encuestas,
//   rechazos), permite filtrar por accion y resultado, y verifica que la cadena de hashes
//   SHA-256 no haya sido alterada.
// COMO FUNCIONA:
//   1. Lee admin.auditoria, admin.estadoAuditoria, admin.verificacion y admin.estadoVerificacion
//      (tienda src/stores/admin.ts). La carga inicial la dispara AdminView al abrir la pestana.
//   2. Cambiar un filtro o pulsar [BOTON ACTUALIZAR AUDITORIA] llama aplicarFiltro() ->
//      admin.cargarAuditoria({ limite, accion?, resultado? }) -> GET /api/admin/auditoria.
//   3. [BOTON VERIFICAR AUDITORIA] llama admin.verificarAuditoria() -> GET /api/admin/auditoria/verificar
//      y muestra [RESULTADO VERIFICACION] (cadena integra o rota).
//   4. Estados: fila "Cargando auditoria..." mientras carga; fila "No hay registros con ese filtro."
//      si esta vacia; si no, una [FILA AUDITORIA] por registro. Los errores salen en el
//      [MENSAJE ERROR] de AdminView (admin.error).
// QUIEN LO USA: src/views/AdminView.vue (pestana "Auditoria de Seguridad", solo con permiso 'auditoria:leer').
// SI QUIERES CAMBIAR ALGO:
//   - Para cambiar el texto/el boton X -> busca <!-- [BOTON X] --> en la plantilla.
//   - Para agregar una accion al filtro -> la constante ACCIONES (debe existir en el backend: grep "accion:" en backend/src/services).
//   - Para agregar una columna -> <th> y <td> aqui + campo en RegistroAuditoria (src/types/api.ts) + backend (auditoria.repository.ts).
//   - Para cambiar colores/espaciado -> bloque /* [ESTILOS] */ abajo o variables en src/style.css.
// =====================================================================
import { reactive } from 'vue';
import { RefreshCw, ShieldAlert, ShieldCheck } from 'lucide-vue-next';
import { useAdminStore } from '../stores/admin';
import type { ResultadoAuditoria } from '../types/api';
import { formatearFechaHora } from '../utils/formato';

/** [TIENDA PINIA] admin: registros de auditoria, filtro activo y verificacion. Ver src/stores/admin.ts. */
const admin = useAdminStore();

/** [FILTROS AUDITORIA] filtro: valores elegidos en los dos selects (accion y resultado). '' = sin filtrar. */
const filtro = reactive<{ accion: string; resultado: '' | ResultadoAuditoria }>({ accion: '', resultado: '' });

/** [FILTROS AUDITORIA] ACCIONES: opciones del select "accion". SI QUIERES CAMBIAR: agrega aqui el nombre exacto que registra el backend (campo accion de la auditoria). */
const ACCIONES = [
  'votar',
  'solicitar_token',
  'login_admin',
  'logout_admin',
  'reuso_refresh_token',
  'crear_encuesta',
  'abrir_encuesta',
  'cerrar_encuesta',
  'eliminar_encuesta',
  'conflicto_version',
] as const;

/**
 * [BOTON FILTRAR AUDITORIA] aplicarFiltro: recarga la bitacora con los filtros actuales.
 * COMO FUNCIONA: lo llaman los dos selects (@change) y [BOTON ACTUALIZAR AUDITORIA]; arma el filtro con limite 100 y
 *   solo agrega accion/resultado si estan elegidos, y llama admin.cargarAuditoria(filtro).
 * SI QUIERES CAMBIAR: cuantos registros se piden -> el valor limite (el backend acepta de 1 a 500).
 */
const aplicarFiltro = (): void => {
  void admin.cargarAuditoria({
    limite: 100,
    ...(filtro.accion ? { accion: filtro.accion } : {}),
    ...(filtro.resultado ? { resultado: filtro.resultado } : {}),
  });
};

/** [AUDITORIA] motivo: devuelve el texto detalle.motivo de un registro (por que se rechazo algo) o '' si no hay. */
const motivo = (detalle: Record<string, unknown>): string => {
  const m = detalle.motivo;
  return typeof m === 'string' ? m : '';
};
</script>

<template>
  <div class="auditoria">
    <!-- [FILTROS AUDITORIA] barra superior: select de accion, select de resultado, [BOTON ACTUALIZAR AUDITORIA] y [BOTON VERIFICAR AUDITORIA] -->
    <div class="barra-auditoria">
      <!-- [FILTRO ACCION] select con v-model = filtro.accion; al cambiar llama aplicarFiltro(). Opciones: constante ACCIONES. -->
      <select v-model="filtro.accion" class="input-text filtro" aria-label="Filtrar por accion" @change="aplicarFiltro">
        <option value="">Todas las acciones</option>
        <option v-for="a in ACCIONES" :key="a" :value="a">{{ a }}</option>
      </select>
      <!-- [FILTRO RESULTADO] select con v-model = filtro.resultado (ok / rechazado / error); al cambiar llama aplicarFiltro(). -->
      <select
        v-model="filtro.resultado"
        class="input-text filtro"
        aria-label="Filtrar por resultado"
        @change="aplicarFiltro"
      >
        <option value="">Todos los resultados</option>
        <option value="ok">ok</option>
        <option value="rechazado">rechazado</option>
        <option value="error">error</option>
      </select>

      <!-- [BOTON ACTUALIZAR AUDITORIA] al hacer clic llama aplicarFiltro() (vuelve a pedir la bitacora). Se deshabilita mientras carga. -->
      <button
        type="button"
        class="btn btn-secondary btn-sm"
        :disabled="admin.estadoAuditoria === 'cargando'"
        @click="aplicarFiltro"
      >
        <RefreshCw :size="14" />
        <span>Actualizar</span>
      </button>

      <!-- [BOTON VERIFICAR AUDITORIA] al hacer clic llama admin.verificarAuditoria() (el servidor recalcula toda la cadena SHA-256).
           Se deshabilita y dice "Verificando..." mientras trabaja. -->
      <button
        type="button"
        class="btn btn-primary btn-sm"
        :disabled="admin.estadoVerificacion === 'cargando'"
        @click="admin.verificarAuditoria()"
      >
        <ShieldCheck :size="14" />
        <span>{{ admin.estadoVerificacion === 'cargando' ? 'Verificando...' : 'Verificar integridad' }}</span>
      </button>
    </div>

    <!-- [RESULTADO VERIFICACION] caja verde (cadena integra, N registros revisados) o roja (cadena rota y en que registro) segun admin.verificacion.integra. -->
    <div v-if="admin.verificacion" :class="['alert', admin.verificacion.integra ? 'alert-success' : 'alert-danger']">
      <component :is="admin.verificacion.integra ? ShieldCheck : ShieldAlert" :size="18" />
      <span v-if="admin.verificacion.integra">
        Cadena integra: {{ admin.verificacion.registrosRevisados }} registros verificados, ninguno fue alterado.
      </span>
      <span v-else>
        ¡Cadena rota en el registro #{{ admin.verificacion.primerRegistroRoto }}! {{ admin.verificacion.motivo }}
      </span>
    </div>

    <!-- [TABLA AUDITORIA] columnas: fecha y hora, accion, actor, resultado y detalle. Para agregar una columna agrega un <th> y un <td> en la [FILA AUDITORIA]. -->
    <div class="table-container">
      <table>
        <thead>
          <tr>
            <th>Fecha y hora</th>
            <th>Accion</th>
            <th>Actor</th>
            <th>Resultado</th>
            <th>Detalle</th>
          </tr>
        </thead>
        <tbody>
          <!-- [CARGANDO] fila de carga mientras llega la bitacora (aun sin datos) -->
          <tr v-if="admin.estadoAuditoria === 'cargando' && admin.auditoria.length === 0">
            <td colspan="5" class="estado-tabla">Cargando auditoria...</td>
          </tr>
          <!-- [ESTADO VACIO] no hay registros con el filtro elegido -->
          <tr v-else-if="admin.auditoria.length === 0">
            <td colspan="5" class="estado-tabla">No hay registros con ese filtro.</td>
          </tr>
          <!-- [FILA AUDITORIA] un registro: fecha, accion, actor, resultado (verde ok / rojo rechazado o error) y detalle (motivo + hash corto; el
               tooltip muestra hash completo y correlation-id para rastrear la peticion en los logs del backend). -->
          <tr v-for="reg in admin.auditoria" :key="reg.id">
            <td class="celda-fecha">{{ formatearFechaHora(reg.created_at) }}</td>
            <td>
              <span class="badge badge-primary">{{ reg.accion }}</span>
            </td>
            <td class="actor-tag">{{ reg.actor }}</td>
            <td>
              <span :class="['badge', reg.resultado === 'ok' ? 'badge-success' : 'badge-danger']">
                {{ reg.resultado }}
              </span>
            </td>
            <td class="celda-detalle" :title="`hash: ${reg.hash}\ncorrelation-id: ${reg.correlation_id ?? '-'}`">
              {{ motivo(reg.detalle) || '—' }}
              <code class="hash">{{ reg.hash.slice(0, 10) }}…</code>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
/* [ESTILOS] [TABLA AUDITORIA] contenedor (.auditoria), barra de filtros y botones (.barra-auditoria, .filtro), .estado-tabla (texto
   de cargando/vacio) y celdas: .celda-fecha, .actor-tag, .celda-detalle y .hash (hash corto en gris). La tabla base esta en src/style.css. */
.auditoria {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.barra-auditoria {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.filtro {
  width: auto;
  min-width: 180px;
}

.estado-tabla {
  text-align: center;
  color: var(--text-muted);
  padding: 32px;
}

.celda-fecha {
  font-size: 0.8125rem;
  color: var(--text-muted);
  white-space: nowrap;
}

.actor-tag {
  font-weight: 600;
  color: var(--text-main);
  font-size: 0.875rem;
}

.celda-detalle {
  font-size: 0.8125rem;
  color: var(--text-muted);
}

.hash {
  display: block;
  font-size: 0.72rem;
  color: var(--text-light);
}
</style>
