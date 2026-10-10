# sistema-antifraude-front

Frontend en Vue 3 + Vite. Consume la API de [sistema-antifraude-backend](https://github.com/DevJhonnTorres/sistema-antifraude-backend).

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
├── public/        # Estáticos (img/)
└── src/
    ├── components/
    ├── layouts/
    ├── router/
    ├── services/  # api.js: llamadas al backend con axios
    └── views/     # Harry, Cartas (TL) y Perfil
```
