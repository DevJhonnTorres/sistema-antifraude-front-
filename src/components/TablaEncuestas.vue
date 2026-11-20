<script setup lang="ts">
// =====================================================================
// [TABLA ENCUESTAS] [COMPONENTE] Gestion de encuestas del admin
// Lee y modifica la tienda Pinia "admin" directamente (sin prop-drilling).
// Los botones se muestran segun el permiso del rol.
// QUE HACE: tabla con titulo, estado (Activa/Cerrada), numero de votos y botones de
//   accion por fila: ver resultados, abrir/cerrar y eliminar.
// COMO FUNCIONA:
//   1. No recibe props: lee admin.encuestas (ya cargadas por AdminView) y admin.estadoEncuestas.
//   2. [BOTON RESULTADOS] -> admin.verResultados(id) (GET /api/admin/encuestas/:id/resultados).
//      [BOTON ABRIR CERRAR ENCUESTA] -> admin.alternarEstado(id) (PATCH /api/admin/encuestas/:id con
//      la version actual; si otro admin la cambio responde 409 CONFLICTO_VERSION y la tienda
//      recarga y muestra un aviso en AdminView).
//      [BOTON ELIMINAR ENCUESTA] -> borrar() pide confirmacion y llama admin.eliminar(id) (DELETE).
//   3. Estados: [CARGANDO] mientras carga y no hay datos; [ESTADO VACIO] si no hay encuestas;
//      si no, una [FILA ENCUESTA] por encuesta. Los errores se muestran en AdminView ([MENSAJE ERROR]).
// QUIEN LO USA: src/views/AdminView.vue (pestana "Gestion de Encuestas").
// SI QUIERES CAMBIAR ALGO:
//   - Para cambiar el texto/el boton X -> busca <!-- [BOTON X] --> en la plantilla.
//   - Para agregar una columna/campo nuevo -> <th> y <td> aqui + tipo EncuestaAdmin en src/types/api.ts +
//     que el backend lo devuelva (el listado admin devuelve la fila completa de la tabla encuestas).
//   - Para cambiar quien ve cada boton -> el v-if="auth.puede('...')" del boton (permisos en src/utils/permisos.ts).
//   - Para cambiar colores/espaciado -> bloque /* [ESTILOS] */ abajo o variables en src/style.css.
// =====================================================================
import { BarChart3, Network, ToggleLeft, ToggleRight, Trash2 } from 'lucide-vue-next';
import { useAdminStore } from '../stores/admin';
import { useAuthStore } from '../stores/auth';
import type { EncuestaAdmin } from '../types/api';

/** [TIENDA PINIA] admin: encuestas del panel, acciones y estados. Ver src/stores/admin.ts. */
const admin = useAdminStore();
/** [ROLES Y PERMISOS] auth: se usa solo para auth.puede(permiso) y decidir que botones se muestran. */
const auth = useAuthStore();

/**
 * [BOTON RESULTADOS] verResultados: pide los resultados de la encuesta y sube la pantalla para verlos.
 * COMO FUNCIONA: admin.verResultados(id) llena admin.resultadosActuales (que AdminView pinta con ResultadosEncuesta);
 *   luego hace scroll suave a 300px. SI QUIERES CAMBIAR: la posicion del scroll es el valor top.
 */
const verResultados = async (e: EncuestaAdmin): Promise<void> => {
  await admin.verResultados(e.id);
  window.scrollTo({ top: 300, behavior: 'smooth' });
};

/**
 * [BOTON ELIMINAR ENCUESTA] borrar: elimina una encuesta tras confirmar.
 * COMO FUNCIONA: confirm() con el titulo y el total de votos; si acepta llama admin.eliminar(id) (DELETE
 *   /api/admin/encuestas/:id). La tienda la quita de la vista y, si el servidor falla, la restaura y muestra el error.
 * SI QUIERES CAMBIAR: el texto de la confirmacion esta en el confirm().
 */
const borrar = async (e: EncuestaAdmin): Promise<void> => {
  if (!confirm(`¿Eliminar la encuesta "${e.titulo}" y sus ${e.total_votos} votos? (la auditoria se conserva)`)) return;
  await admin.eliminar(e.id);
};
</script>

<template>
  <!-- [TABLA ENCUESTAS] contenedor de la tabla (clases .table-container y table estan en src/style.css) -->
  <div class="table-container">
    <!-- [CARGANDO] mientras se piden las encuestas y aun no hay ninguna. Para cambiar el texto edita "Cargando encuestas...". -->
    <p v-if="admin.estadoEncuestas === 'cargando' && admin.encuestas.length === 0" class="estado-tabla">
      Cargando encuestas...
    </p>

    <table v-else>
      <!-- [ENCABEZADO TABLA] nombres de las columnas. Para agregar una columna agrega un <th> aqui y un <td> en la [FILA ENCUESTA]. -->
      <thead>
        <tr>
          <th>Titulo</th>
          <th>Estado</th>
          <th>Votos</th>
          <th class="col-acciones">Acciones</th>
        </tr>
      </thead>
      <tbody>
        <!-- [ESTADO VACIO] no hay encuestas creadas. Para cambiar el texto edita el <td>. -->
        <tr v-if="admin.encuestas.length === 0">
          <td colspan="4" class="estado-tabla">
            No hay encuestas creadas aun. Crea la primera con el boton de arriba.
          </td>
        </tr>

        <!-- [FILA ENCUESTA] una fila por encuesta de admin.encuestas: titulo/descripcion/redes, estado, votos y botones. -->
        <tr v-for="encuesta in admin.encuestas" :key="encuesta.id">
          <td>
            <div class="encuesta-cell">
              <strong>{{ encuesta.titulo }}</strong>
              <span v-if="encuesta.descripcion" class="encuesta-desc-mini">{{ encuesta.descripcion }}</span>
              <!-- [CIDR] redes permitidas de la encuesta -->
              <span v-if="encuesta.redes_permitidas.length" class="encuesta-desc-mini redes">
                <Network :size="12" /> {{ encuesta.redes_permitidas.join(', ') }}
              </span>
            </div>
          </td>
          <!-- [ESTADO ENCUESTA] insignia verde "Activa" o gris "Cerrada" segun encuesta.activa -->
          <td>
            <span :class="['badge', encuesta.activa ? 'badge-success' : 'badge-muted']">
              <span v-if="encuesta.activa" class="dot"></span>
              {{ encuesta.activa ? 'Activa' : 'Cerrada' }}
            </span>
          </td>
          <!-- [TOTAL VOTOS] encuesta.total_votos -->
          <td>
            <span class="badge badge-muted">{{ encuesta.total_votos }}</span>
          </td>
          <td>
            <!-- [ACCIONES] botones de la fila; cada uno depende de un permiso del rol -->
            <div class="actions-group">
              <!-- [BOTON RESULTADOS] al hacer clic llama verResultados(encuesta). Solo con permiso 'resultados:leer'. -->
              <button
                v-if="auth.puede('resultados:leer')"
                type="button"
                class="btn btn-secondary btn-sm"
                title="Ver conteo de votos"
                @click="verResultados(encuesta)"
              >
                <BarChart3 :size="15" />
                <span>Resultados</span>
              </button>

              <!-- [BOTON ABRIR CERRAR ENCUESTA] [BLOQUEO OPTIMISTA] al hacer clic llama admin.alternarEstado(id) (cierra si esta activa, abre si esta cerrada).
                   Solo con permiso 'encuestas:editar'; se deshabilita mientras la accion esta en curso (admin.enProceso). -->
              <button
                v-if="auth.puede('encuestas:editar')"
                type="button"
                class="btn btn-secondary btn-sm"
                :disabled="admin.enProceso[encuesta.id]"
                :title="encuesta.activa ? 'Cerrar encuesta' : 'Reabrir encuesta'"
                @click="admin.alternarEstado(encuesta.id)"
              >
                <component :is="encuesta.activa ? ToggleRight : ToggleLeft" :size="15" />
                <span>{{ encuesta.activa ? 'Cerrar' : 'Abrir' }}</span>
              </button>

              <!-- [BOTON ELIMINAR ENCUESTA] al hacer clic llama borrar(encuesta) (pide confirmacion). Solo con permiso 'encuestas:eliminar'. -->
              <button
                v-if="auth.puede('encuestas:eliminar')"
                type="button"
                class="btn btn-danger btn-sm"
                title="Eliminar encuesta permanentemente"
                @click="borrar(encuesta)"
              >
                <Trash2 :size="15" />
              </button>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
/* [ESTILOS] [TABLA ENCUESTAS] ajustes propios de esta tabla (la tabla base, badges y botones estan en src/style.css):
   .col-acciones (cabecera de acciones a la derecha), .estado-tabla (texto de cargando/vacio), .encuesta-cell y
   .encuesta-desc-mini (titulo + subtexto), .redes (redes CIDR en tipografia monoespaciada) y .actions-group (fila de botones). */
.col-acciones {
  text-align: right;
}

.estado-tabla {
  text-align: center;
  color: var(--text-muted);
  padding: 32px;
}

.encuesta-cell {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.encuesta-desc-mini {
  font-size: 0.8125rem;
  color: var(--text-muted);
}

.redes {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-family: ui-monospace, monospace;
}

.actions-group {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 6px;
}
</style>
