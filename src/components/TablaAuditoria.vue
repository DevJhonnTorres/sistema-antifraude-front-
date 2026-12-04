<script setup lang="ts">
// =====================================================================
// [TABLA AUDITORIA] Bitacora de seguridad + verificacion de integridad
// =====================================================================
import { reactive } from 'vue';
import OcticonIcon from './OcticonIcon.vue';
import { useAdminStore } from '../stores/admin';
import type { ResultadoAuditoria } from '../types/api';
import { formatearFechaHora } from '../utils/formato';

const admin = useAdminStore();

// [FILTROS AUDITORIA]
const filtro = reactive<{ accion: string; resultado: '' | ResultadoAuditoria }>({ accion: '', resultado: '' });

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

// [BOTON FILTRAR AUDITORIA]
const aplicarFiltro = (): void => {
  void admin.cargarAuditoria({
    limite: 100,
    ...(filtro.accion ? { accion: filtro.accion } : {}),
    ...(filtro.resultado ? { resultado: filtro.resultado } : {}),
  });
};

// [AUDITORIA] motivo legible del rechazo, si lo hay
const motivo = (detalle: Record<string, unknown>): string => {
  const m = detalle.motivo;
  return typeof m === 'string' ? m : '';
};
</script>

<template>
  <div class="auditoria">
    <!-- [FILTROS AUDITORIA] + [BOTON VERIFICAR AUDITORIA] -->
    <div class="barra-auditoria">
      <select v-model="filtro.accion" class="input-text filtro" aria-label="Filtrar por accion" @change="aplicarFiltro">
        <option value="">Todas las acciones</option>
        <option v-for="a in ACCIONES" :key="a" :value="a">{{ a }}</option>
      </select>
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

      <!-- [BOTON ACTUALIZAR AUDITORIA] -->
      <button
        type="button"
        class="btn btn-secondary btn-sm"
        :disabled="admin.estadoAuditoria === 'cargando'"
        @click="aplicarFiltro"
      >
        <OcticonIcon name="sync" :size="14" />
        <span>Actualizar</span>
      </button>

      <!-- [BOTON VERIFICAR AUDITORIA] recalcula la cadena SHA-256 completa -->
      <button
        type="button"
        class="btn btn-primary btn-sm"
        :disabled="admin.estadoVerificacion === 'cargando'"
        @click="admin.verificarAuditoria()"
      >
        <OcticonIcon name="shield-check" :size="14" />
        <span>{{ admin.estadoVerificacion === 'cargando' ? 'Verificando...' : 'Verificar integridad' }}</span>
      </button>
    </div>

    <!-- [RESULTADO VERIFICACION] -->
    <div v-if="admin.verificacion" :class="['alert', admin.verificacion.integra ? 'alert-success' : 'alert-danger']">
      <OcticonIcon :name="admin.verificacion.integra ? 'shield-check' : 'shield-x'" :size="16" />
      <span v-if="admin.verificacion.integra">
        Cadena integra: {{ admin.verificacion.registrosRevisados }} registros verificados, ninguno fue alterado.
      </span>
      <span v-else>
        ¡Cadena rota en el registro #{{ admin.verificacion.primerRegistroRoto }}! {{ admin.verificacion.motivo }}
      </span>
    </div>

    <!-- [TABLA AUDITORIA] -->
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
          <tr v-if="admin.estadoAuditoria === 'cargando' && admin.auditoria.length === 0">
            <td colspan="5" class="estado-tabla">Cargando auditoria...</td>
          </tr>
          <tr v-else-if="admin.auditoria.length === 0">
            <td colspan="5" class="estado-tabla">No hay registros con ese filtro.</td>
          </tr>
          <!-- [FILA AUDITORIA] -->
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
/* [ESTILOS] [TABLA AUDITORIA] */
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
  color: var(--muted);
  padding: 32px;
}

.celda-fecha {
  font-family: var(--font-mono);
  font-size: 0.8125rem;
  color: var(--muted);
  white-space: nowrap;
}

.actor-tag {
  font-family: var(--font-mono);
  font-weight: 500;
  color: var(--ink);
  font-size: 0.8125rem;
}

.celda-detalle {
  font-size: 0.8125rem;
  color: var(--muted);
}

.hash {
  display: block;
  font-size: 0.72rem;
  color: var(--dim);
}
</style>
