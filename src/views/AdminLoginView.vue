<script setup lang="ts">
// =====================================================================
// [VISTA LOGIN] [FORMULARIO LOGIN] Acceso de administradores
// =====================================================================
import { reactive } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { AlertCircle, KeyRound, Lock, Mail, User } from 'lucide-vue-next';
import { useAuthStore } from '../stores/auth';

const auth = useAuthStore();
const router = useRouter();
const route = useRoute();

// [CAMPO EDAD] edad arranca vacia (undefined) y v-model.number la vuelve numero
const formulario = reactive<{ email: string; password: string; edad: number | undefined }>({
  email: '',
  password: '',
  edad: undefined,
});

// [BOTON INICIAR SESION]
const entrar = async (): Promise<void> => {
  const ok = await auth.login(formulario.email, formulario.password, formulario.edad);
  formulario.password = '';
  if (ok) {
    // [SEGURIDAD] solo se redirige a rutas internas (evita redirecciones abiertas)
    const destino =
      typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/admin')
        ? route.query.redirect
        : '/admin';
    await router.replace(destino);
  }
};
</script>

<template>
  <div class="login-wrapper">
    <div class="card login-card">
      <div class="login-icon">
        <Lock :size="28" />
      </div>
      <h2 class="login-title">Acceso de Administrador</h2>
      <p class="login-subtitle">Ingresa con tu correo y clave para gestionar encuestas y auditoria.</p>

      <!-- [FORMULARIO LOGIN] -->
      <form class="login-form" @submit.prevent="entrar">
        <!-- [CAMPO CORREO] -->
        <div class="input-group">
          <label class="input-label" for="email">Correo</label>
          <div class="input-with-icon">
            <Mail :size="17" class="icon-inside" />
            <input
              id="email"
              v-model.trim="formulario.email"
              type="email"
              autocomplete="username"
              placeholder="admin@ejemplo.com"
              class="input-text input-pl"
              required
            />
          </div>
        </div>

        <!-- [CAMPO CLAVE] -->
        <div class="input-group">
          <label class="input-label" for="password">Clave</label>
          <div class="input-with-icon">
            <KeyRound :size="17" class="icon-inside" />
            <input
              id="password"
              v-model="formulario.password"
              type="password"
              autocomplete="current-password"
              placeholder="Tu clave"
              class="input-text input-pl"
              required
            />
          </div>
        </div>

        <!-- [CAMPO EDAD] -->
        <div class="input-group">
          <label class="input-label" for="edad">Edad</label>
          <div class="input-with-icon">
            <User :size="17" class="icon-inside" />
            <input
              id="edad"
              v-model.number="formulario.edad"
              type="number"
              min="1"
              max="120"
              placeholder="Tu edad"
              class="input-text input-pl"
              required
            />
          </div>
        </div>

        <!-- [MENSAJE ERROR] credenciales incorrectas o demasiados intentos -->
        <div v-if="auth.estado === 'error'" class="alert alert-danger" role="alert">
          <AlertCircle :size="16" />
          <span>{{ auth.error }}</span>
        </div>

        <!-- [BOTON INICIAR SESION] -->
        <button type="submit" class="btn btn-primary btn-block" :disabled="auth.estado === 'cargando'">
          <span>{{ auth.estado === 'cargando' ? 'Verificando...' : 'Iniciar Sesion' }}</span>
        </button>
      </form>
    </div>
  </div>
</template>

<style scoped>
/* [ESTILOS] [VISTA LOGIN] */
.login-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 55vh;
}

.login-card {
  width: 100%;
  max-width: 420px;
  text-align: center;
  padding: 36px 28px;
}

.login-icon {
  width: 54px;
  height: 54px;
  background-color: var(--primary-light);
  color: var(--primary);
  border-radius: var(--radius-lg);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 16px auto;
}

.login-title {
  font-size: 1.45rem;
  margin-bottom: 6px;
}

.login-subtitle {
  color: var(--text-muted);
  font-size: 0.875rem;
  margin-bottom: 24px;
  line-height: 1.5;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
  text-align: left;
}

.input-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.input-label {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--text-main);
}

.input-with-icon {
  position: relative;
  display: flex;
  align-items: center;
}

.icon-inside {
  position: absolute;
  left: 12px;
  color: var(--text-light);
  pointer-events: none;
}

.input-pl {
  padding-left: 38px !important;
}

.btn-block {
  width: 100%;
  padding: 11px;
  font-size: 0.9375rem;
}
</style>
