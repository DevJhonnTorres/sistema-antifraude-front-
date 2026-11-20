<script setup lang="ts">
// =====================================================================
// [VISTA LOGIN] [FORMULARIO LOGIN] Acceso de administradores
// QUE HACE: pantalla con correo + clave para entrar al panel /admin.
// COMO FUNCIONA:
//   1. El usuario escribe correo y clave (objeto reactivo "formulario").
//   2. Al enviar se llama entrar() -> auth.login() (tienda src/stores/auth.ts)
//      -> POST /api/auth/login. El backend devuelve el access token (queda solo
//      en memoria) y deja el refresh token en una cookie HttpOnly.
//   3. Estados (auth.estado): 'cargando' = boton deshabilitado con "Verificando...";
//      'error' = se muestra [MENSAJE ERROR] con auth.error; 'listo' = redirige.
//   4. Tras entrar redirige a ?redirect=/admin... si existe (solo rutas /admin) o a /admin.
// QUIEN LO USA: ruta /admin/login (name 'AdminLogin') en src/router/index.ts con
//   meta soloInvitados (si ya hay sesion, la guardia manda a /admin).
//   La guardia manda aqui desde /admin cuando no hay sesion.
// SI QUIERES CAMBIAR ALGO:
//   - Para cambiar el texto/el boton X -> busca <!-- [BOTON INICIAR SESION] --> en la plantilla.
//   - Para agregar un campo nuevo -> plantilla aqui + "formulario" + auth.login() en
//     src/stores/auth.ts + apiAuth.login en src/services/api.ts + backend (loginSchema en
//     backend/src/schemas/index.ts y auth.service.ts).
//   - Para cambiar colores/espaciado -> bloque /* [ESTILOS] */ abajo o variables en src/style.css.
// =====================================================================
import { reactive } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { AlertCircle, KeyRound, Lock, Mail } from 'lucide-vue-next';
import { useAuthStore } from '../stores/auth';

/** [AUTENTICACION] auth: tienda de sesion (login, estado, error). Ver src/stores/auth.ts. */
const auth = useAuthStore();
/** [RUTAS] router: para redirigir despues de entrar. */
const router = useRouter();
/** [RUTAS] route: ruta actual; de aqui se lee ?redirect=. */
const route = useRoute();

/** [FORMULARIO LOGIN] formulario: valores de los campos [CAMPO CORREO] y [CAMPO CLAVE]. SI QUIERES CAMBIAR: agrega aqui el campo nuevo y su input con v-model. */
const formulario = reactive({ email: '', password: '' });

/**
 * [BOTON INICIAR SESION] entrar: se ejecuta al enviar el formulario (clic o Enter).
 * COMO FUNCIONA: llama auth.login(email, password); limpia la clave del formulario SIEMPRE (por seguridad);
 *   si el login fue bien redirige con router.replace (para que "atras" no vuelva al login).
 * SI QUIERES CAMBIAR: a donde se va tras entrar -> variable "destino" (por defecto '/admin').
 */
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
  <!-- [VISTA LOGIN] contenedor centrado de la pantalla de acceso -->
  <div class="login-wrapper">
    <div class="card login-card">
      <!-- [ENCABEZADO VISTA] icono, titulo y subtitulo. Para cambiar el titulo edita el <h2> "Acceso de Administrador". -->
      <div class="login-icon">
        <Lock :size="28" />
      </div>
      <h2 class="login-title">Acceso de Administrador</h2>
      <p class="login-subtitle">Ingresa con tu correo y clave para gestionar encuestas y auditoria.</p>

      <!-- [FORMULARIO LOGIN] al enviarse (@submit.prevent) llama entrar() sin recargar la pagina -->
      <form class="login-form" @submit.prevent="entrar">
        <!-- [CAMPO CORREO] v-model.trim = formulario.email (se quitan espacios). Para otro placeholder edita placeholder="..." -->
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

        <!-- [CAMPO CLAVE] v-model = formulario.password (type password, no se guarda en ningun lado) -->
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

        <!-- [MENSAJE ERROR] credenciales incorrectas (401 "Correo o clave incorrectos") o demasiados intentos (429 LIMITE_PETICIONES).
             El texto viene de auth.error, armado por mensajeError() en src/services/http.ts. -->
        <div v-if="auth.estado === 'error'" class="alert alert-danger" role="alert">
          <AlertCircle :size="16" />
          <span>{{ auth.error }}</span>
        </div>

        <!-- [BOTON INICIAR SESION] type=submit: al hacer clic dispara el submit del formulario -> entrar().
             Mientras auth.estado es 'cargando' se deshabilita y dice "Verificando...". Para cambiar el texto edita el <span>. -->
        <button type="submit" class="btn btn-primary btn-block" :disabled="auth.estado === 'cargando'">
          <span>{{ auth.estado === 'cargando' ? 'Verificando...' : 'Iniciar Sesion' }}</span>
        </button>
      </form>
    </div>
  </div>
</template>

<style scoped>
/* [ESTILOS] [VISTA LOGIN] tarjeta de login centrada: .login-wrapper (centra en pantalla), .login-card (ancho maximo 420px),
   .login-icon (cuadro del candado), .login-title y .login-subtitle (textos). */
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

/* [ESTILOS] [FORMULARIO LOGIN] .login-form (columna de campos), .input-group/.input-label (etiqueta + campo),
   .input-with-icon/.icon-inside/.input-pl (icono dentro del input) y .btn-block (boton de ancho completo). */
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
