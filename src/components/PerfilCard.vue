<script setup>
// muestra el perfil; los datos le llegan desde PerfilView por props
defineProps({
  foto: { type: String, required: true },
  // parrafos de "Sobre mi"
  sobreMi: { type: Array, required: true },
  // listas de { titulo, fecha, detalle }
  educacion: { type: Array, default: () => [] },
  experiencia: { type: Array, default: () => [] },
})
</script>

<template>
  <!-- contenedor que centra todo el perfil y limita su ancho -->
  <div class="perfil">
    <h1>Mi perfil</h1>

    <!-- foto de perfil, centrada bajo el titulo -->
    <img class="foto" :src="foto" alt="Foto de perfil">

    <!-- bloque 1: sobre mi -->
    <section>
      <h2>Sobre mí</h2>
      <p v-for="(parrafo, i) in sobreMi" :key="i">{{ parrafo }}</p>
    </section>

    <!-- bloque 2: educacion (cada .item es un estudio: titulo, fecha y detalle) -->
    <section>
      <h2>Educación</h2>
      <div v-for="item in educacion" :key="item.titulo" class="item">
        <h3>{{ item.titulo }}</h3>
        <p class="fecha">{{ item.fecha }}</p>
        <p>{{ item.detalle }}</p>
      </div>
    </section>

    <!-- bloque 3: experiencia (misma estructura que educacion) -->
    <section>
      <h2>Experiencia</h2>
      <div v-for="item in experiencia" :key="item.titulo" class="item">
        <h3>{{ item.titulo }}</h3>
        <p class="fecha">{{ item.fecha }}</p>
        <p>{{ item.detalle }}</p>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* centra el perfil y no lo deja crecer mas de 800px (se lee mejor en pantallas grandes) */
.perfil{
  max-width: 800px;
  margin: 0 auto;
}

h1{
  text-align: center;
}

/* foto de perfil: centrada, con ancho maximo de 280px y esquinas redondeadas */
.foto{
  display: block;              /* para poder centrarla con margin auto */
  width: 100%;
  max-width: 280px;
  height: auto;                /* mantiene la proporcion de la foto */
  margin: 0 auto 20px auto;
  border-radius: 10px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
}

/* cada bloque (Sobre mi, Educacion, Experiencia) es una caja blanca */
section{
  background-color: #ffffff;
  border-radius: 10px;
  padding: 5px 20px 15px 20px;
  margin-bottom: 20px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
}

/* titulo de cada bloque, con una linea debajo */
h2{
  border-bottom: 2px solid #222222;
  padding-bottom: 6px;
}

/* cada estudio o trabajo */
.item h3{
  margin-bottom: 4px;
}

/* la fecha va mas suave para diferenciarla del detalle */
.fecha{
  color: #777777;
  font-size: 14px;
  margin: 0 0 6px 0;
}
</style>
