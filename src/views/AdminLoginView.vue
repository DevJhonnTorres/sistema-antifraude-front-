<script setup lang="ts">
// =====================================================================
// [VISTA LOGIN] [FORMULARIO LOGIN] Acceso de administradores
// =====================================================================
import { reactive } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import OcticonIcon from '../components/OcticonIcon.vue';
import { vReveal } from '../directives/reveal';
import { useAuthStore } from '../stores/auth';

const auth = useAuthStore();
const router = useRouter();
const route = useRoute();

const formulario = reactive({ email: '', password: '' });

// [BOTON INICIAR SESION]
const entrar = async (): Promise<void> => {
  const ok = await auth.login(formulario.email, formulario.password);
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
    <div v-reveal class="card login-card">
      <div class="login-icon">
        <OcticonIcon name="lock" :size="22" />
      </div>
      <span class="eyebrow login-eyebrow">01 —— Acceso</span>
      <h2 class="login-title">Acceso de <em>Administrador</em></h2>
      <p class="login-subtitle">Ingresa con tu correo y clave para gestionar encuestas y auditoria.</p>

      <!-- [FORMULARIO LOGIN] -->
      <form class="login-form" @submit.prevent="entrar">
        <!-- [CAMPO CORREO] -->
        <div class="input-group">
          <label class="input-label" for="email">Correo</label>
          <div class="input-with-icon">
            <OcticonIcon name="mail" :size="16" class="icon-inside" />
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
            <OcticonIcon name="key" :size="16" class="icon-inside" />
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

        <!-- [MENSAJE ERROR] credenciales incorrectas o demasiados intentos -->
        <div v-if="auth.estado === 'error'" class="alert alert-danger" role="alert">
          <OcticonIcon name="alert" :size="16" />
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
  max-width: 440px;
  text-align: left;
  padding: 40px 32px;
}

.login-icon {
  width: 52px;
  height: 52px;
  border: 1px solid var(--ink);
  color: var(--ink);
  border-radius: var(--radius);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 0 24px 0;
}

.login-eyebrow {
  display: block;
  margin-bottom: 12px;
}

.login-title {
  font-size: 2rem;
  letter-spacing: -0.04em;
  margin-bottom: 8px;
}

.login-subtitle {
  color: var(--muted);
  font-size: 0.9375rem;
  margin-bottom: 28px;
  line-height: 1.6;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.input-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.input-label {
  font-family: var(--font-mono);
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.2em;
  color: var(--label);
}

.input-with-icon {
  position: relative;
  display: flex;
  align-items: center;
}

.icon-inside {
  position: absolute;
  left: 13px;
  color: var(--dim);
  pointer-events: none;
}

.input-pl {
  padding-left: 38px !important;
}

.btn-block {
  width: 100%;
  padding: 14px;
  font-size: 0.9375rem;
}
</style>
