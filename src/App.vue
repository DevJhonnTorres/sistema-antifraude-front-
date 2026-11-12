<script setup lang="ts">
// [CONFIGURACION] componente raiz
import MainLayout from './layouts/MainLayout.vue';
</script>

<template>
  <!-- [ENCABEZADO] [PIE DE PAGINA] el layout pone el encabezado y el pie; la vista de la ruta actual va en su slot -->
  <MainLayout>
    <RouterView />
  </MainLayout>
</template>
