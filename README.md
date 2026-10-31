# sistema-antifraude-front

Frontend en Vue 3 + Vite para un sistema de **encuestas anti-fraude con auditoría**. Consume la API de [sistema-antifraude-backend](https://github.com/DevJhonnTorres/sistema-antifraude-backend).

Tiene dos vistas:

- **Votante:** ve las encuestas activas y vota. No necesita cuenta.
- **Admin:** entra con una clave y administra encuestas, resultados y auditoría.

## Uso

```bash
# 1. levantar el backend (en el otro repo) en http://localhost:3000
# 2. levantar el front
npm install
npm run dev
```

En desarrollo, Vite redirige `/api` al backend (ver `vite.config.js`).
En producción define `VITE_API_URL` con la URL del backend (ver `.env.example`).

## Estructura

```
├── public/        # Estáticos
└── src/
    ├── assets/
    │   └── estilos.css              # Tema global (oscuro, verde neon) y estilos responsive
    ├── components/
    │   ├── FormularioEncuesta.vue   # Crear encuesta (admin)
    │   └── ResultadosEncuesta.vue   # Conteo de votos (admin)
    ├── layouts/
    │   └── MainLayout.vue           # Encabezado con los enlaces
    ├── router/
    │   └── index.js                 # Rutas de votante y admin
    ├── services/
    │   ├── api.js                   # Llamadas al backend con axios
    │   └── votante.js               # Identificador de votante en el navegador
    └── views/
        ├── EncuestasView.vue        # Votante: lista de encuestas activas
        ├── VotarView.vue            # Votante: responder y enviar el voto
        └── AdminView.vue            # Admin: login, panel, auditoría
```

## Mapa de navegación

```mermaid
flowchart LR
    H[Encabezado] --> E["/ <br/>Encuestas activas"]
    H --> AD["/admin <br/>Administración"]
    E -->|Votar| V["/votar/:id <br/>Formulario de voto"]
    V -->|Enviar| G["¡Gracias por votar!"]
    G -->|Volver| E
    AD -->|Clave correcta| P[Panel de admin]
    AD -->|Clave incorrecta| AD
    P -->|Salir| AD
```

## Vista de votante

### Lista de encuestas (`/`)

```
┌──────────────────────────────────────────────────────┐
│        [ Encuestas ]   [ Admin ]                     │  ← encabezado
├──────────────────────────────────────────────────────┤
│  Encuestas activas                                   │
│                                                      │
│  ┌────────────────────────────────────────────────┐  │
│  │ Título de la encuesta                          │  │
│  │ Descripción corta                              │  │
│  │ Preguntas: 3                                   │  │
│  │ Votar  →                                       │  │
│  └────────────────────────────────────────────────┘  │
│                                                      │
│  ┌────────────────────────────────────────────────┐  │
│  │ Otra encuesta                                  │  │
│  │ Preguntas: 1                                   │  │
│  │ Votar  →                                       │  │
│  └────────────────────────────────────────────────┘  │
│                                                      │
│  (si no hay encuestas: "No hay encuestas activas")   │
└──────────────────────────────────────────────────────┘
```

### Formulario de voto (`/votar/:id`)

```
┌──────────────────────────────────────────────────────┐
│        [ Encuestas ]   [ Admin ]                     │
├──────────────────────────────────────────────────────┤
│  Título de la encuesta                               │
│  Descripción                                         │
│                                                      │
│  ┌─ ¿Pregunta 1? ─────────────────────────────────┐  │
│  │  ( ) Opción A                                  │  │
│  │  ( ) Opción B                                  │  │
│  └────────────────────────────────────────────────┘  │
│                                                      │
│  ┌─ ¿Pregunta 2? ─────────────────────────────────┐  │
│  │  ( ) Opción C                                  │  │
│  │  ( ) Opción D                                  │  │
│  └────────────────────────────────────────────────┘  │
│                                                      │
│  [ Enviar voto ]                                     │
│  Error: "Ya votaste en esta encuesta"                │  ← si el backend rechaza
└──────────────────────────────────────────────────────┘

Después de enviar:

┌──────────────────────────────────────────────────────┐
│  ¡Gracias por votar!                                 │
│  Tu voto quedó registrado.                           │
│  Volver a las encuestas                              │
└──────────────────────────────────────────────────────┘
```

## Vista de admin

### Login (`/admin`, sin sesión)

```
┌──────────────────────────────────────────────────────┐
│        [ Encuestas ]   [ Admin ]                     │
├──────────────────────────────────────────────────────┤
│  Administración                                      │
│                                                      │
│  [ Clave de admin          ]  [ Entrar ]             │
│  Error: "Clave incorrecta"                           │  ← si falla
└──────────────────────────────────────────────────────┘
```

### Panel (`/admin`, con sesión)

```
┌──────────────────────────────────────────────────────┐
│        [ Encuestas ]   [ Admin ]                     │
├──────────────────────────────────────────────────────┤
│  Administración                       [ Salir ]      │
│                                                      │
│  Nueva encuesta                                      │
│  [ Título                              ]             │
│  [ Descripción                         ]             │
│  Pregunta 1                                          │
│  [ Texto de la pregunta                ]             │
│  [ Opciones separadas por coma         ]  [ Quitar ] │
│  [ Agregar pregunta ]   [ Crear encuesta ]           │
│                                                      │
│  Encuestas                                           │
│  ┌──────────────┬─────────┬──────────┬─────────────┐ │
│  │ Título       │ Estado  │ Preguntas│ Acciones    │ │
│  ├──────────────┼─────────┼──────────┼─────────────┤ │
│  │ Encuesta 1   │ Activa  │    3     │ [Cerrar]    │ │
│  │              │         │          │ [Resultados]│ │
│  │              │         │          │ [Eliminar]  │ │
│  ├──────────────┼─────────┼──────────┼─────────────┤ │
│  │ Encuesta 2   │ Cerrada │    1     │ [Abrir]     │ │
│  └──────────────┴─────────┴──────────┴─────────────┘ │
│                                                      │
│  Resultados: Encuesta 1          (al pulsar)         │
│  Total de votos: 12                                  │
│  ¿Pregunta 1?                                        │
│    - Opción A: 7                                     │
│    - Opción B: 5                                     │
│                                                      │
│  Auditoría                                           │
│  ┌─────────────┬──────────────┬───────────┬────────┐ │
│  │ Fecha       │ Acción       │ Actor     │ Estado │ │
│  ├─────────────┼──────────────┼───────────┼────────┤ │
│  │ 24/10 10:02 │ votar        │ votante   │ ok     │ │
│  │ 24/10 10:01 │ votar        │ votante   │ rechaz.│ │
│  │ 24/10 09:58 │ login_admin  │ admin     │ ok     │ │
│  └─────────────┴──────────────┴───────────┴────────┘ │
└──────────────────────────────────────────────────────┘
```

## Cómo se guardan los datos en el navegador

| Dato | Dónde | Para qué |
| --- | --- | --- |
| `votanteId` | `localStorage` | Identifica al votante anónimo en su navegador |
| `adminToken` | `sessionStorage` | Sesión de admin mientras la pestaña esté abierta |

El front nunca habla directo con Supabase. La clave de admin y la service key viven solo en el backend.
