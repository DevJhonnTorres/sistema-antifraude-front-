<script setup>
import PerfilCard from '../components/PerfilCard.vue'

// la vista tiene los datos; el componente solo los muestra
const foto = '/img/juan-vallejo.jpg'

const sobreMi = [
  'Soy un desarrollador apasionado de Cali, Colombia, actualmente estudiante ' +
    'de octavo semestre de Ingeniería de Sistemas.',
  'Me destaco por mis habilidades de comunicación, mi adaptabilidad a diversos ' +
    'entornos de trabajo y mi actitud profesional. Disfruto trabajar en equipo, ' +
    'aprender nuevas tecnologías y aportar valor real a cada proyecto en el que participo.',
]

const educacion = [
  {
    titulo: 'Ingeniería Informática',
    fecha: '2023 — Presente',
    detalle: 'Universidad Santiago de Cali, miembro de la Incubadora de Investigación y Desarrollo Comba',
  },
  {
    titulo: 'Vicepresidente de IEEE Computer Society USC',
    fecha: '2025 — 2026',
    detalle: 'Universidad Santiago de Cali - Colombia',
  },
  {
    titulo: 'Hacker Ético',
    fecha: '2025 — 2026',
    detalle: 'Cisco Networking Academy',
  },
]

const experiencia = [
  {
    titulo: 'Desarrollador Backend en CodeLiance',
    fecha: 'Febrero de 2025 — Presente',
    detalle: 'Apoyo en la sistematización y automatización de la información de procesos administrativos y documentales.',
  },
  {
    titulo: 'TechNova Solutions – Desarrollador Backend',
    fecha: 'Abril — Noviembre de 2024',
    detalle:
      'Como parte del equipo de desarrollo backend de TechNova Solutions, contribuí a la ' +
      'construcción de plataformas web escalables, incluida una aplicación SaaS para la gestión ' +
      'residencial. Mi rol incluyó el diseño de APIs RESTful con Node.js, Express y Prisma, la ' +
      'administración de bases de datos PostgreSQL, la automatización de procesos internos con ' +
      'Python y AutoHotKey, la integración de flujos de trabajo con Google Workspace y la ' +
      'participación activa en decisiones de arquitectura y despliegues de sistemas.',
  },
  {
    titulo: 'Miembro de ETH Cali y participante de hackatones Web3',
    fecha: '2026 — Presente',
    detalle: 'Miembro activo de ETH Cali, participando en hackatones de Web3 y criptomonedas.',
  },
]
</script>

<template>
  <div class="p">
    <!-- los datos del perfil se envian al componente por props -->
    <PerfilCard
      :foto="foto"
      :sobre-mi="sobreMi"
      :educacion="educacion"
      :experiencia="experiencia"
    />
  </div>
</template>

<style scoped>
/* fondo de la vista */
.p{
  font-family: Arial, sans-serif;
  padding: 20px;
  min-height: 100%;
  box-sizing: border-box;
  background-color: #f4f4f4;   /* gris muy claro para que las secciones blancas resalten */
}
</style>
