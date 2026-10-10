<script setup>
// card reutilizable para TL (cartas) y Harry (personajes)
// no busca datos: todo le llega desde la vista por props
defineProps({
  imagen: { type: String, required: true },
  nombre: { type: String, required: true },
  // lineas de texto debajo del nombre (elixir, casa, patronus...)
  detalles: { type: Array, default: () => [] },
  // 'auto' para las cartas; Harry usa una altura fija para que las fotos se vean parejas
  alturaImagen: { type: String, default: 'auto' },
})
</script>

<template>
  <div class="card">
    <img :src="imagen" :alt="nombre" :style="{ height: alturaImagen }">
    <h2>{{ nombre }}</h2>
    <p v-for="(detalle, i) in detalles" :key="i">{{ detalle }}</p>
  </div>
</template>

<style scoped>
/* cada card */
.card{
  background-color: #ffffff;
  border-radius: 10px;
  font-family: Arial, sans-serif;
  text-align: center;
  padding: 10px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
  transition: transform 0.2s;
}

/* efecto al pasar el mouse sobre la card */
.card:hover{
  transform: scale(1.05);
}

/* la imagen se adapta al ancho de la card sin deformarse */
.card img{
  width: 100%;
  object-fit: cover;
  border-radius: 8px;
}

.card h2{
  font-size: 18px;
  margin: 8px 0;
}

.card p{
  font-size: 14px;
  margin: 4px 0;
  color: #444444;
}
</style>
