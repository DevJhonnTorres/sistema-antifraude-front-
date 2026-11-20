# sistema-antifraude-frontend

Frontend en **Vue 3 + Pinia + TypeScript estricto (sin `any`)** del sistema de encuestas anti-fraude con auditoría (proyecto #18). Consume la API de [sistema-antifraude-backend](https://github.com/DevJhonnTorres/sistema-antifraude-backend).

> **Guía para modificar el proyecto:** ver [GUIA-DE-CAMBIOS.md](./GUIA-DE-CAMBIOS.md) (mapa de pantallas, flujo de datos y recetas paso a paso).

## Uso

```bash
npm install
cp .env.example .env
npm run dev        # http://localhost:5173 (el backend debe correr en :3000)
npm test           # pruebas con Vitest
npm run build      # vue-tsc (tipos estrictos) + build de producción
```

## Cómo se cumple cada lineamiento

| Lineamiento | Implementación | Dónde |
| --- | --- | --- |
| TypeScript de punta a punta | Contratos de la API tipados, `strict` + `noUncheckedIndexedAccess`, cero `any`; `vue-tsc` corre en cada build | `src/types/api.ts` |
| Access Token en memoria | Vive solo en la tienda `auth` (no se persiste). Al recargar se recupera con `/auth/refresh` usando la cookie HttpOnly | `src/stores/auth.ts` |
| Pinia normalizado | `porId` + `ids` en encuestas y panel admin; estado `inactivo/cargando/listo/error` explícito por sección; caché de 30 s en la lista pública | `src/stores/*` |
| Persistencia selectiva | Solo se guarda en `localStorage` en qué encuestas ya votó el navegador (con validación al leer). Nunca tokens | `src/stores/votante.ts`, `src/utils/persistencia.ts` |
| Navigation Guards asíncronos | `beforeEach` espera a recuperar la sesión y revisa el permiso del rol antes de entrar a `/admin` | `src/router/index.ts` |
| Axios tipado con interceptores y reintentos | Agrega `Authorization` y `x-correlation-id`; ante 401 refresca **una sola vez** aunque fallen varias peticiones a la vez; reintenta GET con espera exponencial ante fallas de red o 502/503/504 | `src/services/http.ts` |
| Fingerprinting (#18) | SHA-256 de Canvas + WebGL + entorno, con Web Crypto. Se envían también señales (`webdriver`, canvas y WebGL disponibles) para el puntaje de riesgo | `src/services/huella.ts` |
| Flujo de voto con token de un solo uso | Huella → pedir token → votar → guardar comprobante | `src/stores/votante.ts` |
| Bloqueo optimista guiado | Si otro admin cambió la encuesta (409), se recarga la versión actual y se explica qué pasó | `src/stores/admin.ts → alternarEstado` |
| Sin prop-drilling | Las tablas leen y modifican Pinia directamente | `src/components/Tabla*.vue` |

## Índice de etiquetas (para buscar con Cmd + F)

Todo está comentado con etiquetas entre corchetes, **sin tildes**. En las plantillas van como `<!-- [BOTON ENVIAR VOTO] -->` y en CSS como `/* [ESTILOS] ... */`.

| Etiqueta | Qué encuentras |
| --- | --- |
| `[BOTON VOTAR]`, `[BOTON ENVIAR VOTO]`, `[BOTON VOLVER]` | Botones del votante |
| `[BOTON CREAR ENCUESTA]`, `[BOTON PUBLICAR ENCUESTA]`, `[BOTON AGREGAR PREGUNTA]`, `[BOTON ELIMINAR PREGUNTA]` | Formulario de encuesta |
| `[BOTON RESULTADOS]`, `[BOTON ABRIR CERRAR ENCUESTA]`, `[BOTON ELIMINAR ENCUESTA]`, `[BOTON CERRAR RESULTADOS]` | Tabla de encuestas |
| `[BOTON VERIFICAR AUDITORIA]`, `[BOTON ACTUALIZAR AUDITORIA]`, `[FILTROS AUDITORIA]` | Pestaña de auditoría |
| `[BOTON INICIAR SESION]`, `[BOTON CERRAR SESION]`, `[BOTON CERRAR TODAS LAS SESIONES]` | Sesión de admin |
| `[FORMULARIO LOGIN]`, `[FORMULARIO ENCUESTA]`, `[FORMULARIO VOTO]`, `[CAMPO ...]` | Formularios y sus campos |
| `[VISTA ENCUESTAS]`, `[VISTA VOTAR]`, `[VISTA LOGIN]`, `[VISTA ADMIN]` | Pantallas |
| `[TARJETA ENCUESTA]`, `[TABLA ENCUESTAS]`, `[TABLA AUDITORIA]`, `[RESULTADOS]`, `[METRICAS]`, `[PESTANAS]` | Partes de la interfaz |
| `[ENCABEZADO]`, `[MENU NAVEGACION]`, `[PIE DE PAGINA]` | Layout |
| `[MENSAJE ERROR]`, `[MENSAJE AVISO]`, `[CARGANDO]`, `[ESTADO VACIO]` | Estados visuales |
| `[TIENDA PINIA]`, `[ESTADO CARGA]`, `[CACHE]` | Estado global |
| `[API]`, `[INTERCEPTOR]`, `[REINTENTOS]`, `[ERRORES]` | Comunicación con el backend |
| `[AUTENTICACION]`, `[TOKEN ACCESO]`, `[TOKEN REFRESCO]`, `[GUARDIA DE NAVEGACION]`, `[ROLES Y PERMISOS]` | Seguridad |
| `[HUELLA DIGITAL]`, `[TOKEN DE VOTO]`, `[ANTI-FRAUDE]`, `[CIDR]`, `[BLOQUEO OPTIMISTA]` | Reglas del proyecto #18 |
| `[ESTILOS]`, `[ESTILOS GLOBALES]` | CSS |
| `[COMPONENTE]`, `[LAYOUT]`, `[CONTENIDO]`, `[ENCABEZADO VISTA]`, `[ENCABEZADO TABLA]`, `[ACCIONES]` | Encabezados de archivo y zonas de la plantilla |
| `[BOTON ACTUALIZAR LISTA]`, `[BOTON IR AL PANEL]`, `[BOTON EXPLORAR ENCUESTAS]`, `[BOTON ENTENDIDO]`, `[BOTON FILTRAR AUDITORIA]`, `[BOTON PESTANA ENCUESTAS]`, `[BOTON PESTANA AUDITORIA]` | Botones adicionales (lista, panel, avisos, auditoría, pestañas) |
| `[LISTA ENCUESTAS]`, `[FILA ENCUESTA]`, `[ESTADO ENCUESTA]`, `[TOTAL VOTOS]`, `[FILA AUDITORIA]`, `[RESULTADO VERIFICACION]`, `[FILTRO ACCION]`, `[FILTRO RESULTADO]`, `[BARRA DE PROGRESO]` | Listas, filas y partes de tablas y resultados |
| `[CAMPO TITULO]`, `[CAMPO DESCRIPCION]`, `[CAMPO NOMBRE]`, `[CAMPO REDES PERMITIDAS]`, `[CAMPO PREGUNTA]`, `[CAMPO OPCIONES]`, `[CAMPOS GENERALES]`, `[CAMPO CORREO]`, `[CAMPO CLAVE]`, `[VISTA PREVIA OPCIONES]`, `[PREGUNTAS]`, `[OPCIONES DE RESPUESTA]` | Campos de los formularios |
| `[VOTO EXITOSO]`, `[YA VOTASTE]`, `[COMPROBANTE]` | Confirmación del voto |
| `[RUTAS]`, `[BASE DE DATOS]`, `[VALIDACION]`, `[TABULACION]`, `[AUDITORIA]`, `[SEGURIDAD]` | Referencias a rutas, datos y reglas |
| `[TIPOS]`, `[CONFIGURACION]`, `[UTILIDADES]`, `[PRUEBAS]`, `[DESARROLLO]` | Contratos tipados, Vite/entorno, helpers, pruebas y herramientas de desarrollo |

## Despliegue (Vercel)

La cookie del refresh token es `SameSite=Strict`, así que el front y la API deben compartir origen. Por eso `vercel.json` reescribe `/api/*` hacia el backend: **reemplaza `REEMPLAZAR-CON-URL-DEL-BACKEND` por la URL real del backend** y deja `VITE_API_URL=/api`.
