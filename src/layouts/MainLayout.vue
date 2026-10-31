<script setup>
// enlaces del encabezado: cada uno lleva a una vista
const enlaces = [
  { nombre: 'Encuestas', ruta: '/' },
  { nombre: 'Admin', ruta: '/admin' },
]
</script>

<template>
  <!-- encabezado: RouterLink le pone la clase "activo" al enlace de la vista abierta -->
  <header class="encabezado">
    <RouterLink
      v-for="enlace in enlaces"
      :key="enlace.ruta"
      :to="enlace.ruta"
      exact-active-class="activo"
    >
      {{ enlace.nombre }}
    </RouterLink>
  </header>

  <!-- aqui se muestra la vista (votante o admin) -->
  <main class="contenido">
    <slot />
  </main>
</template>

<style>
/* barra de navegacion */
.encabezado{
  display: flex;
  justify-content: center;
  gap: 10px;
  padding: 12px;
  background-color: #000000;
  border-bottom: 2px solid #00ff88;
}

.encabezado a{
  color: #ffffff;
  text-decoration: none;
  padding: 8px 20px;
  border-radius: 6px;
}

.encabezado a:hover{
  background-color: #333333;
}

.encabezado a.activo{
  background-color: #00ff88;
  color: #000000;
}

/* el contenido se centra y no pasa de 900px */
.contenido{
  max-width: 900px;
  margin: 0 auto;
  padding: 16px;
}

/* en celular los enlaces son mas pequenos */
@media (max-width: 600px){
  .encabezado a{
    padding: 8px 12px;
  }
}
</style>
