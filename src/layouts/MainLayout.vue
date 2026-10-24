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
      active-class="activo"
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
/* estilos globales (sin "scoped"): el encabezado y el area de contenido */

/* la pagina ocupa toda la ventana: encabezado arriba y el contenido llena el resto */
body{
  margin: 0;
  font-family: Arial, sans-serif;
}

#app{
  height: 100vh;
  display: flex;
  flex-direction: column;
}

/* barra de navegacion */
.encabezado{
  display: flex;
  justify-content: center;
  gap: 10px;
  padding: 12px;
  background-color: #222222;
}

.encabezado a{
  color: #ffffff;
  text-decoration: none;
  font-size: 16px;
  padding: 8px 20px;
  border-radius: 6px;
}

.encabezado a:hover{
  background-color: #555555;
}

.encabezado a.activo{
  background-color: #ffffff;
  color: #222222;
}

/* el contenido ocupa todo el espacio bajo el encabezado y hace scroll solo */
.contenido{
  flex: 1;
  overflow-y: auto;
  padding: 16px;
}

/* en celular el contenido ocupa todo el ancho */
@media (max-width: 600px){
  .encabezado a{
    padding: 8px 12px;
  }
}
</style>
