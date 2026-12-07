<script setup lang="ts">
// =====================================================================
// [TABLA ENCUESTAS] Gestion de encuestas del admin
// Lee y modifica la tienda Pinia "admin" directamente (sin prop-drilling).
// Los botones se muestran segun el permiso del rol.
// =====================================================================
import OcticonIcon from './OcticonIcon.vue';
import { useAdminStore } from '../stores/admin';
import { useAuthStore } from '../stores/auth';
import type { EncuestaAdmin } from '../types/api';

const admin = useAdminStore();
const auth = useAuthStore();

// [BOTON RESULTADOS]
const verResultados = async (e: EncuestaAdmin): Promise<void> => {
  await admin.verResultados(e.id);
  window.scrollTo({ top: 300, behavior: 'smooth' });
};

// [BOTON ELIMINAR ENCUESTA] pide confirmacion
const borrar = async (e: EncuestaAdmin): Promise<void> => {
  if (!confirm(`¿Eliminar la encuesta "${e.titulo}" y sus ${e.total_votos} votos? (la auditoria se conserva)`)) return;
  await admin.eliminar(e.id);
};
</script>

<template>
  <div class="table-container">
    <!-- [CARGANDO] -->
    <p v-if="admin.estadoEncuestas === 'cargando' && admin.encuestas.length === 0" class="estado-tabla">
      Cargando encuestas...
    </p>

    <table v-else>
      <thead>
        <tr>
          <th>Titulo</th>
          <th>Estado</th>
          <th>Votos</th>
          <th class="col-acciones">Acciones</th>
        </tr>
      </thead>
      <tbody>
        <!-- [ESTADO VACIO] -->
        <tr v-if="admin.encuestas.length === 0">
          <td colspan="4" class="estado-tabla">
            No hay encuestas creadas aun. Crea la primera con el boton de arriba.
          </td>
        </tr>

        <!-- [FILA ENCUESTA] -->
        <tr v-for="encuesta in admin.encuestas" :key="encuesta.id">
          <td>
            <div class="encuesta-cell">
              <strong>{{ encuesta.titulo }}</strong>
              <span v-if="encuesta.descripcion" class="encuesta-desc-mini">{{ encuesta.descripcion }}</span>
              <!-- [CIDR] redes permitidas de la encuesta -->
              <span v-if="encuesta.redes_permitidas.length" class="encuesta-desc-mini redes">
                <OcticonIcon name="globe" :size="12" /> {{ encuesta.redes_permitidas.join(', ') }}
              </span>
            </div>
          </td>
          <td>
            <span :class="['badge', encuesta.activa ? 'badge-success' : 'badge-muted']">
              <span v-if="encuesta.activa" class="dot"></span>
              {{ encuesta.activa ? 'Activa' : 'Cerrada' }}
            </span>
          </td>
          <td>
            <span class="badge badge-muted">{{ encuesta.total_votos }}</span>
          </td>
          <td>
            <div class="actions-group">
              <!-- [BOTON RESULTADOS] -->
              <button
                v-if="auth.puede('resultados:leer')"
                type="button"
                class="btn btn-secondary btn-sm"
                title="Ver conteo de votos"
                @click="verResultados(encuesta)"
              >
                <OcticonIcon name="graph" :size="14" />
                <span>Resultados</span>
              </button>

              <!-- [BOTON ABRIR CERRAR ENCUESTA] [BLOQUEO OPTIMISTA] -->
              <button
                v-if="auth.puede('encuestas:editar')"
                type="button"
                class="btn btn-secondary btn-sm"
                :disabled="admin.enProceso[encuesta.id]"
                :title="encuesta.activa ? 'Cerrar encuesta' : 'Reabrir encuesta'"
                @click="admin.alternarEstado(encuesta.id)"
              >
                <OcticonIcon :name="encuesta.activa ? 'issue-closed' : 'issue-reopened'" :size="14" />
                <span>{{ encuesta.activa ? 'Cerrar' : 'Abrir' }}</span>
              </button>

              <!-- [BOTON ELIMINAR ENCUESTA] -->
              <button
                v-if="auth.puede('encuestas:eliminar')"
                type="button"
                class="btn btn-danger btn-sm"
                title="Eliminar encuesta permanentemente"
                @click="borrar(encuesta)"
              >
                <OcticonIcon name="trash" :size="14" />
              </button>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
/* [ESTILOS] [TABLA ENCUESTAS] */
.col-acciones {
  text-align: right;
}

.estado-tabla {
  text-align: center;
  color: var(--muted);
  padding: 32px;
}

.encuesta-cell {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.encuesta-cell strong {
  font-family: var(--font-display);
  font-weight: 500;
  font-size: 1rem;
  letter-spacing: -0.02em;
}

.encuesta-desc-mini {
  font-size: 0.8125rem;
  color: var(--muted);
}

.redes {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-family: var(--font-mono);
}

.actions-group {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 6px;
}
</style>
