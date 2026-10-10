<script setup>
// enlaces del encabezado: cada uno lleva a una vista
const enlaces = [
  { nombre: 'Harry', ruta: '/harry' },
  { nombre: 'TL', ruta: '/tl' },
  { nombre: 'P', ruta: '/perfil' },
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

  <!-- aqui se muestra la vista (Harry, TL o P) -->
  <main class="contenido">
    <slot />
  </main>
</template>

<style>
/* estilos globales (sin "scoped"): el encabezado y el area de contenido */

/* la pagina ocupa toda la ventana: encabezado arriba y el contenido llena el resto */
body{
  margin: 0;
}

#app{
  height: 100vh;
  display: flex;
  flex-direction: column;
}

/* barra de navegacion */
.encabezado{
  display: flex;               /* pone los enlaces uno al lado del otro */
  justify-content: center;     /* los centra en la barra */
  gap: 10px;                   /* espacio entre enlaces */
  padding: 12px;
  background-color: #222222;
}

/* cada enlace de la barra, con forma de boton */
.encabezado a{
  color: #ffffff;
  text-decoration: none;
  font-size: 16px;
  padding: 8px 20px;
  border-radius: 6px;
  font-family: Arial, sans-serif;
}

/* efecto al pasar el mouse */
.encabezado a:hover{
  background-color: #555555;
}

/* la vista abierta queda resaltada */
.encabezado a.activo{
  background-color: #ffffff;
  color: #222222;
}

/* el contenido ocupa todo el espacio bajo el encabezado y hace scroll solo */
.contenido{
  flex: 1;
  overflow-y: auto;
}
</style>
