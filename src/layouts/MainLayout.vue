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
  background-color: #00a651;
}

.encabezado a{
  color: #ffffff;
  text-decoration: none;
  font-size: 16px;
  padding: 8px 20px;
  border-radius: 6px;
}

.encabezado a:hover{
  background-color: #008a43;
}

.encabezado a.activo{
  background-color: #ffffff;
  color: #00a651;
}

/* el contenido ocupa todo el espacio bajo el encabezado y hace scroll solo */
.contenido{
  flex: 1;
  overflow-y: auto;
  padding: 16px;
}

/* centra lo de adentro y no lo deja pasar de 900px */
.contenido > div{
  max-width: 900px;
  margin: 0 auto;
}

/* cada bloque (encuesta, formulario, resultados) en un recuadro */
.caja{
  border: 1px solid #dddddd;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 16px;
}

/* los campos de texto ocupan todo el ancho, uno debajo del otro */
.caja input:not([type="radio"]){
  display: block;
  width: 100%;
  box-sizing: border-box;
  padding: 8px;
  margin-bottom: 8px;
}

button{
  margin: 2px;
  padding: 6px 12px;
  cursor: pointer;
}

/* las tablas se pueden mover de lado en celular */
.tabla{
  overflow-x: auto;
  margin-bottom: 16px;
}

.tabla table{
  width: 100%;
  border-collapse: collapse;
}

.tabla th,
.tabla td{
  border: 1px solid #dddddd;
  padding: 8px;
  text-align: left;
}

.tabla th{
  background-color: #f2f2f2;
}

/* en celular el contenido ocupa todo el ancho */
@media (max-width: 600px){
  .encabezado a{
    padding: 8px 12px;
  }
}
</style>
