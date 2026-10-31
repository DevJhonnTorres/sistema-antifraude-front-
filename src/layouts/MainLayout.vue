<script setup>
// enlaces del encabezado: cada uno lleva a una vista
const enlaces = [
  { nombre: 'Encuestas', ruta: '/' },
  { nombre: 'Admin', ruta: '/admin' },
]
</script>

<template>
  <!-- encabezado fijo arriba: marca a la izquierda y enlaces a la derecha -->
  <header class="encabezado">
    <RouterLink to="/" class="marca">
      ANTI<span class="marca-barra">//</span>FRAUDE
    </RouterLink>

    <!-- RouterLink le pone la clase "activo" al enlace de la vista abierta -->
    <nav class="enlaces">
      <RouterLink
        v-for="enlace in enlaces"
        :key="enlace.ruta"
        :to="enlace.ruta"
        exact-active-class="activo"
      >
        {{ enlace.nombre }}
      </RouterLink>
    </nav>
  </header>

  <!-- aqui se muestra la vista (votante o admin) -->
  <main class="contenido">
    <slot />
  </main>

  <footer class="pie">
    <span class="punto"></span> sistema en linea · votos auditados
  </footer>
</template>

<style>
/* sin "scoped": el encabezado, el contenido y el pie envuelven todas las vistas */

#app{
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

/* barra de navegacion: se queda pegada arriba al hacer scroll */
.encabezado{
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px clamp(16px, 4vw, 40px);
  background-color: rgba(5, 8, 7, 0.85);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid var(--borde);
  box-shadow: 0 1px 0 rgba(0, 255, 156, 0.15), 0 8px 24px rgba(0, 0, 0, 0.5);
}

.marca{
  font-family: var(--fuente-titulo);
  font-weight: 800;
  font-size: 1.1rem;
  letter-spacing: 0.12em;
  color: var(--texto);
  text-decoration: none;
  white-space: nowrap;
}

.marca-barra{
  color: var(--verde);
  text-shadow: 0 0 10px var(--verde);
}

.enlaces{
  display: flex;
  gap: 6px;
}

.enlaces a{
  color: var(--texto-suave);
  text-decoration: none;
  font-size: 0.85rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  padding: 8px 14px;
  border: 1px solid transparent;
  transition: color 0.2s, border-color 0.2s;
}

.enlaces a:hover{
  color: var(--verde);
  border-color: var(--borde);
}

/* la vista abierta queda resaltada con el verde */
.enlaces a.activo{
  color: var(--verde);
  border-color: var(--verde);
  box-shadow: 0 0 12px var(--verde-brillo), inset 0 0 12px rgba(0, 255, 156, 0.12);
}

/* el contenido se centra y no pasa de 1000px para que se lea bien en pantallas grandes */
.contenido{
  flex: 1;
  width: 100%;
  max-width: 1000px;
  margin: 0 auto;
  padding: clamp(20px, 4vw, 40px) clamp(16px, 4vw, 32px);
}

.pie{
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 16px;
  font-size: 0.75rem;
  letter-spacing: 0.08em;
  color: var(--texto-suave);
  border-top: 1px solid var(--borde);
}

/* puntito verde que parpadea */
.punto{
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: var(--verde);
  box-shadow: 0 0 8px var(--verde);
  animation: parpadeo 1.6s ease-in-out infinite;
}

@keyframes parpadeo{
  50%{ opacity: 0.3; }
}

/* en celular la marca se achica para que quepan los enlaces */
@media (max-width: 480px){
  .marca{
    font-size: 0.9rem;
  }

  .enlaces a{
    padding: 6px 10px;
    font-size: 0.75rem;
  }
}
</style>
