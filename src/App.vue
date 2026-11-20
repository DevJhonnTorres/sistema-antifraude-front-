<script setup lang="ts">
// =====================================================================
// [CONFIGURACION] [ENCABEZADO] [PIE DE PAGINA] Componente raiz
//
// QUE HACE: envuelve toda la app en el layout y muestra la vista de la ruta actual.
// COMO FUNCIONA: 1) MainLayout pone encabezado, menu y pie. 2) <RouterView />
//   renderiza la vista que corresponde a la URL (ver src/router/index.ts).
// QUIEN LO USA: src/main.ts (createApp(App)).
// SI QUIERES CAMBIAR ALGO:
//   - Para cambiar encabezado, menu o pie -> edita src/layouts/MainLayout.vue.
//   - Para agregar una pantalla -> src/router/index.ts (y la vista en src/views/).
// =====================================================================
import MainLayout from './layouts/MainLayout.vue';
</script>

<template>
  <!-- [VISTA ENCUESTAS] [VISTA VOTAR] [VISTA ADMIN] <RouterView /> cambia segun la URL; el contenido va dentro del layout -->
  <!-- [ENCABEZADO] [PIE DE PAGINA] el layout pone el encabezado y el pie; la vista de la ruta actual va en su slot -->
  <MainLayout>
    <RouterView />
  </MainLayout>
</template>
