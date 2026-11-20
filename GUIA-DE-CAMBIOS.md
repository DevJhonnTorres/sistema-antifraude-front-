# Guía de cambios del frontend

Esta guía es para ti, dueño del proyecto: te dice **dónde está cada cosa** y **qué tocar, paso a paso**, para cambiar la aplicación sin perderte. Todo está comentado en el código con etiquetas entre corchetes y **sin tildes** (por ejemplo `[BOTON ENVIAR VOTO]`): usa **Cmd + F** (en VS Code, **Cmd + Shift + F** para buscar en todo el proyecto) con esa etiqueta y llegas directo al lugar.

Las rutas de archivos son relativas a `frontend/` salvo que diga `backend/`.

---

## 1. Mapa de pantallas

| Ruta | Vista (`src/views/`) | Componentes que usa | Tienda Pinia (`src/stores/`) | Endpoint del backend |
| --- | --- | --- | --- | --- |
| `/` | `EncuestasView.vue` `[VISTA ENCUESTAS]` | (tarjetas dentro de la misma vista) | `encuestas.ts` (`cargarLista`), `votante.ts` (`yaVoto`) | `GET /api/encuestas` |
| `/votar/:id` | `VotarView.vue` `[VISTA VOTAR]` | (formulario dentro de la misma vista) | `encuestas.ts` (`cargarDetalle`), `votante.ts` (`enviarVoto`) | `GET /api/encuestas/:id`, `POST /api/encuestas/:id/token`, `POST /api/encuestas/:id/votar` |
| `/admin/login` | `AdminLoginView.vue` `[VISTA LOGIN]` | (formulario dentro de la misma vista) | `auth.ts` (`login`) | `POST /api/auth/login` |
| `/admin` | `AdminView.vue` `[VISTA ADMIN]` | `FormularioEncuesta.vue`, `ResultadosEncuesta.vue`, `TablaEncuestas.vue`, `TablaAuditoria.vue` | `admin.ts`, `auth.ts` | ver tabla de abajo |

Todas las pantallas se pintan dentro de `src/layouts/MainLayout.vue` (`[ENCABEZADO]`, `[MENU NAVEGACION]`, `[PIE DE PAGINA]`), que `src/App.vue` envuelve con `<RouterView />`.

Dónde está cada cosa dentro del panel `/admin`:

| Parte de la pantalla | Archivo | Acción de la tienda `admin` | Endpoint |
| --- | --- | --- | --- |
| Lista inicial | `AdminView.vue` (`onMounted`) | `cargarEncuestas` | `GET /api/admin/encuestas` |
| `[FORMULARIO ENCUESTA]` → `[BOTON PUBLICAR ENCUESTA]` | `FormularioEncuesta.vue` + `AdminView.vue` (`crear`) | `crear` | `POST /api/admin/encuestas` |
| `[BOTON ABRIR CERRAR ENCUESTA]` | `TablaEncuestas.vue` | `alternarEstado` | `PATCH /api/admin/encuestas/:id` (manda `activa` y `version`) |
| `[BOTON ELIMINAR ENCUESTA]` | `TablaEncuestas.vue` (`borrar`) | `eliminar` | `DELETE /api/admin/encuestas/:id` |
| `[BOTON RESULTADOS]` → `[RESULTADOS]` | `TablaEncuestas.vue` → `ResultadosEncuesta.vue` | `verResultados` | `GET /api/admin/encuestas/:id/resultados` |
| Pestaña de auditoría `[TABLA AUDITORIA]` | `TablaAuditoria.vue` | `cargarAuditoria` | `GET /api/admin/auditoria` |
| `[BOTON VERIFICAR AUDITORIA]` | `TablaAuditoria.vue` | `verificarAuditoria` | `GET /api/admin/auditoria/verificar` |
| `[BOTON CERRAR SESION]` | `AdminView.vue` (`salir`) | `auth.logout` | `POST /api/auth/logout` |
| `[BOTON CERRAR TODAS LAS SESIONES]` | `AdminView.vue` (`salirDeTodo`) | `auth.logoutTodas` | `POST /api/auth/logout-todas` |

Los permisos por rol (qué botones ve cada uno) están en `src/utils/permisos.ts` y **deben coincidir** con `backend/src/domain/permisos.ts`. El frontend solo oculta o muestra; el backend es quien realmente prohíbe.

---

## 2. Cómo fluye un dato desde el backend hasta la pantalla

Ejemplo: la lista de encuestas de `/`.

```
Base de datos  →  backend/src/repositories/encuestas.repository.ts   (SELECT con json_agg)
              →  backend/src/services/encuestas.service.ts           (aPublica: decide QUÉ campos salen)
              →  backend/src/controllers/encuestas.controller.ts     (res.json)
              →  backend/src/routes/index.ts                         (GET /api/encuestas)
   ─── red ───
              →  src/services/http.ts          (Axios: agrega x-correlation-id y Authorization, reintenta GET, refresca el token en 401)
              →  src/services/api.ts           (apiVotante.listarEncuestas, devuelve EncuestaPublica[])
              →  src/types/api.ts              (el tipo EncuestaPublica: contrato de lo que llega)
              →  src/stores/encuestas.ts       (guarda en porId + ids, estado 'cargando'/'listo'/'error', caché de 30 s)
              →  src/views/EncuestasView.vue   (lee encuestas.lista y pinta una [TARJETA ENCUESTA] por cada una)
```

Reglas importantes:

- Los componentes **no llaman a la API directo**: siempre pasan por una acción de la tienda, que usa `src/services/api.ts`.
- Si algo falla, la tienda guarda el texto en `error` (lo arma `mensajeError()` de `src/services/http.ts`) y la vista lo pinta en su `[MENSAJE ERROR]`.
- Todo lo que llega de la red pasa por un tipo de `src/types/api.ts`. Si el backend agrega o cambia un campo, **hay que reflejarlo ahí** o `vue-tsc` se queja.
- Tipos de estado de carga: `'inactivo' | 'cargando' | 'listo' | 'error'` (`EstadoCarga`), por eso cada vista tiene `[CARGANDO]`, `[MENSAJE ERROR]` y `[ESTADO VACIO]`.

---

## 3. Recetas

### Receta 1: cambiar un texto, un botón o un color

**Texto o botón**

1. Abre el archivo de la pantalla (tabla del punto 1) y busca con Cmd + F la etiqueta del botón, por ejemplo `[BOTON ENVIAR VOTO]` (en `src/views/VotarView.vue`) o `[BOTON CREAR ENCUESTA]` (en `src/views/AdminView.vue`).
2. Cambia el texto del `<span>` que está dentro del botón. El comentario sobre el botón te dice qué función llama al hacer clic.
3. Si el texto es un título de pestaña del navegador, está en `src/router/index.ts` (`meta.titulo` de cada ruta).
4. Si el texto viene del servidor (por ejemplo "Correo o clave incorrectos"), está en el backend (`backend/src/services/*.ts`), no en el frontend.

**Color o espaciado**

1. Colores globales (primario, éxito, peligro, bordes): variables CSS al inicio de `src/style.css` (busca `[ESTILOS GLOBALES]`). Cambiar una variable cambia toda la app.
2. Un color de una sola pantalla: en el bloque `<style scoped>` del mismo archivo `.vue`, busca `[ESTILOS]` y el nombre de la parte (por ejemplo `[ESTILOS] [PESTANAS]` en `AdminView.vue`).

**Cómo verificar:** `npm run dev`, abre http://localhost:5173 y recarga. Luego `npm run typecheck` y `npm test`.

---

### Receta 2: agregar un campo nuevo a la encuesta (formulario + mostrarlo)

**Ejemplo real que ya existe:** el campo **nombre** (3 a 15 caracteres), creado con la migración `backend/migrations/002_nombre_encuesta.sql`. Sigue el mismo camino para tu campo. Abajo uso `nombre` como guía y, si agregas otro, reemplázalo por el tuyo.

**A. Backend (hazlo primero; el frontend solo envía lo que el backend acepta)**

1. **Migración nueva** en `backend/migrations/`: crea `003_<lo_que_sea>.sql`. Nunca edites una migración ya aplicada (se guarda un checksum). Ejemplo, copiado de la 002:
   ```sql
   alter table encuestas
     add column nombre text not null default ''
     check (nombre = '' or char_length(nombre) between 3 and 15);
   ```
   Se aplica con `cd backend && npm run migrar`.
2. **Tipo de dominio:** agrega el campo a `Encuesta` y `NuevaEncuesta` en `backend/src/domain/tipos.ts` (el `nombre` ya está ahí).
3. **Validación Zod:** agrega el campo a `crearEncuestaSchema` en `backend/src/schemas/index.ts` (busca `[CAMPO NOMBRE]`: `nombre: textoSeguro(3, 15)`).
4. **Repositorio:** agrega la columna al `INSERT` de `crear` en `backend/src/repositories/encuestas.repository.ts` (busca `[CAMPO NOMBRE]`). El `SELECT` ya trae todas las columnas (`e.*`), así que las lecturas devuelven el campo solas.
5. **¿Lo ve el votante?** Los endpoints públicos pasan por `aPublica` en `backend/src/services/encuestas.service.ts`, que **solo deja salir los campos que listes ahí**. Hoy `nombre` **no** se devuelve al votante; el endpoint de admin (`GET /api/admin/encuestas`) sí devuelve la fila completa. Si quieres que el votante lo vea, agrégalo a `EncuestaPublica` y a `aPublica`.

**B. Frontend**

1. **Tipo** en `src/types/api.ts`:
   - Para enviarlo al crear: en `NuevaEncuesta` (busca `[CAMPO NOMBRE]`, ya tiene `nombre: string`).
   - Para mostrarlo en el panel: agrégalo a `EncuestaAdmin` (hoy **no** tiene `nombre`; agrega `nombre: string`).
   - Para mostrarlo al votante: agrégalo a `EncuestaPublica`.
2. **Formulario** `src/components/FormularioEncuesta.vue`:
   - Agrega el valor inicial en el objeto `nueva` (busca `[FORMULARIO ENCUESTA] nueva`).
   - Copia el bloque `<!-- [CAMPO NOMBRE] -->` de la plantilla y cámbiale el `id`, el `v-model` y el texto.
   - En la función `enviar` (busca `[BOTON PUBLICAR ENCUESTA]`) agrega el campo al objeto que se emite y límpialo al final.
   - Si tiene reglas de largo, ponlas como constantes (`NOMBRE_MIN` / `NOMBRE_MAX`) con el mismo valor que Zod y la migración.
3. **La tienda** `src/stores/admin.ts` (acción `crear`) **no necesita cambios**: manda el objeto tal cual a `apiAdmin.crearEncuesta`.
4. **Mostrarlo en la tabla del admin:** en `src/components/TablaEncuestas.vue` busca `[ENCABEZADO TABLA]` y agrega un `<th>`; en `[FILA ENCUESTA]` agrega un `<td>` con `{{ encuesta.nombre }}` (y sube el `colspan` del `[ESTADO VACIO]`).
5. **Mostrarlo al votante:** en `src/views/EncuestasView.vue`, dentro de `[TARJETA ENCUESTA]`, agrega `{{ encuesta.nombre }}` (solo funciona si hiciste el paso A.5).

**Cómo verificar**

- `cd backend && npm run migrar && npm run typecheck && npm test`.
- `cd frontend && npm run typecheck && npm test`.
- En el navegador: crea una encuesta con el campo vacío o fuera de rango. Debe aparecer el error local `[MENSAJE ERROR] [CAMPO NOMBRE]` (formulario) o el error del servidor (`VALIDACION`, 400) en el `[MENSAJE ERROR]` del panel.

---

### Receta 3: agregar una pantalla/ruta nueva y protegerla por rol

Ejemplo: una pantalla `/admin/reportes` que solo ve quien tenga el permiso `auditoria:leer`.

1. **Crea la vista** `src/views/ReportesView.vue` copiando la estructura de `AdminView.vue` (encabezado de archivo con `QUE HACE / COMO FUNCIONA / QUIEN LO USA / SI QUIERES CAMBIAR ALGO`).
2. **Registra la ruta** en `src/router/index.ts` dentro de `routes` (busca `[VISTA ADMIN]` y copia ese bloque):
   ```ts
   {
     path: '/admin/reportes',
     name: 'Reportes',
     component: () => import('../views/ReportesView.vue'),
     meta: { requiereAuth: true, permiso: 'auditoria:leer', titulo: 'Reportes' },
   },
   ```
   - `requiereAuth: true` hace que la guardia `[GUARDIA DE NAVEGACION]` (`router.beforeEach`) verifique la sesión; si no hay, manda a `/admin/login?redirect=...`.
   - `permiso` es uno de los valores del tipo `Permiso` (`src/utils/permisos.ts`). Si el rol no lo tiene, la guardia lo manda a la ruta `Encuestas`.
3. **Si necesitas un permiso nuevo:** agrégalo al tipo `Permiso` y a `PERMISOS_POR_ROL` en `src/utils/permisos.ts` **y en `backend/src/domain/permisos.ts`** (deben ser idénticos).
4. **Enlace de acceso:** en el menú, agrega un elemento al arreglo `enlaces` de `src/layouts/MainLayout.vue` (busca `[MENU NAVEGACION]`), o un botón con `<RouterLink to="/admin/reportes">` dentro de `AdminView.vue`. Para ocultarlo según el rol usa `v-if="auth.puede('auditoria:leer')"`.
5. **Protege también el backend:** cada endpoint que use la pantalla debe tener `requierePermiso('...')` en `backend/src/routes/index.ts`. El frontend solo oculta; el backend es la seguridad real.

**Cómo verificar:** entra con un admin sin ese permiso y escribe la URL a mano: debes terminar en `/`. Entra sin sesión: debes terminar en `/admin/login`. Luego `npm run typecheck`.

---

### Receta 4: consumir un endpoint nuevo del backend

Ejemplo: `GET /api/admin/estadisticas` devuelve `{ totalVotos: number }`.

1. **Backend:** crea el controlador, el servicio y la ruta en `backend/src/routes/index.ts` (con `autenticar` y `requierePermiso` si es de admin). Valida las entradas con Zod en `backend/src/schemas/index.ts`.
2. **Tipo:** en `src/types/api.ts` agrega la interfaz de la respuesta, por ejemplo `EstadisticasAdmin`. Es el contrato; nunca uses `any`.
3. **Función de API:** en `src/services/api.ts`, dentro de `apiAdmin` (o `apiVotante` si es público), agrega:
   ```ts
   estadisticas: async (): Promise<EstadisticasAdmin> =>
     (await http.get<EstadisticasAdmin>('/admin/estadisticas')).data,
   ```
   La URL base `/api` ya la pone `http` (ver `src/services/http.ts`). Pasa los ids con `encodeURIComponent` como las demás.
4. **Tienda:** en `src/stores/admin.ts` agrega el estado (`ref<EstadisticasAdmin | null>`, y un `EstadoCarga`), una acción con el mismo patrón de `cargarAuditoria` (`'cargando'` → `try` → `'listo'` / `catch` con `fallo(e)` y `'error'`) y **devuélvelos en el `return`** del final. Si guarda datos de sesión, limpia el estado en `reiniciar`.
5. **Pantalla:** en la vista o componente que lo use, llama a la acción en `onMounted` o en un botón y pinta `[CARGANDO]`, `[MENSAJE ERROR]` y el dato.
6. **Prueba:** agrega un caso en `tests/tiendas.test.ts` siguiendo los existentes.

**Cómo verificar:** `npm run typecheck`, `npm test` y mira en la pestaña Network del navegador que la petición salga a `/api/admin/estadisticas` con `Authorization: Bearer ...`.

---

### Receta 5: agregar una pestaña nueva al panel admin

Hoy hay dos pestañas: **Gestión de Encuestas** y **Auditoría de Seguridad** (`[PESTANAS]` en `src/views/AdminView.vue`).

1. **Crea el componente** de la pestaña en `src/components/` (por ejemplo `TablaUsuarios.vue`), que lea la tienda directamente (como `TablaEncuestas.vue`).
2. **Amplía el tipo** `Pestana` al inicio del `<script setup>` de `AdminView.vue`: `type Pestana = 'encuestas' | 'auditoria' | 'usuarios';`.
3. **Importa** el componente junto a los demás.
4. **Agrega el botón** en la zona `[PESTANAS]`: copia `[BOTON PESTANA AUDITORIA]`, cambia el id (`'usuarios'`), el texto y el permiso del `v-if` (crea un computed como `puedeVerAuditoria`, usando `auth.puede('...')`).
5. **Agrega el contenido** al final de la plantilla, junto a `[TABLA ENCUESTAS]` y `[TABLA AUDITORIA]`:
   ```html
   <TablaUsuarios v-if="pestanaActiva === 'usuarios' && puedeVerUsuarios" />
   ```
6. **Carga de datos:** si debe cargarse al abrir la pestaña, añade una condición en `abrirPestana` (como la de `'auditoria'`).
7. Si necesita datos nuevos, sigue la **Receta 4**.

**Cómo verificar:** abre `/admin` con roles distintos (superadmin, admin, auditor) y confirma que la pestaña aparece solo para quien corresponde.

---

### Receta 6: cambiar el flujo de voto (huella → token → votar)

El flujo completo vive en **una sola función**: `enviarVoto` de `src/stores/votante.ts` (busca `[BOTON ENVIAR VOTO]`). La pantalla `VotarView.vue` solo llama a esa función.

Orden actual:

1. `[HUELLA DIGITAL]` `calcularHuella()` (`src/services/huella.ts`): SHA-256 de Canvas + WebGL + entorno, y devuelve también las señales (`canvas`, `webgl`, `webdriver`, `zonaHoraria`). Se calcula una sola vez por pestaña (caché en memoria).
2. `[TOKEN DE VOTO]` `apiVotante.solicitarToken(id, huella, senales)` → `POST /api/encuestas/:id/token`. El backend revisa red (`[CIDR]`), si el dispositivo ya votó y el puntaje de riesgo; devuelve un token de un solo uso.
3. `apiVotante.votar(id, token, huella, respuestas)` → `POST /api/encuestas/:id/votar`. Devuelve el `comprobante`.
4. La tienda guarda `{ comprobante, fecha }` en `votadas` (persiste en `localStorage` con la clave `antifraude:votadas`; nunca tokens).

Qué tocar según lo que quieras:

| Quieres... | Archivos |
| --- | --- |
| Agregar una señal nueva a la huella (por ejemplo, idioma) | `src/services/huella.ts` (`rasgosEntorno` o `senales`) + `SenalesCliente` en `src/types/api.ts` + `solicitarTokenSchema` en `backend/src/schemas/index.ts` + `SenalesCliente` y `evaluarRiesgo` en `backend/src/domain/antifraude.ts` |
| Quitar o agregar un paso (por ejemplo confirmar con un código) | `enviarVoto` en `src/stores/votante.ts` + función nueva en `src/services/api.ts` + endpoint en el backend (Receta 4) |
| Cambiar qué se envía por pregunta | el `map` de `enviarVoto` en `src/views/VotarView.vue` + `RespuestaVotoEnviada` en `src/types/api.ts` + `votarSchema` en el backend |
| Cambiar el mensaje de éxito o del comprobante | `[VOTO EXITOSO]` / `[COMPROBANTE]` en `src/views/VotarView.vue` |
| Cambiar cuándo se rechaza por riesgo | `backend/src/domain/antifraude.ts` (`evaluarRiesgo`) o la variable `UMBRAL_RIESGO` del backend (por defecto 60) |
| Cambiar cómo se muestra "ya votó" | `yaVoto` en `src/stores/votante.ts` y la insignia `[TARJETA ENCUESTA]` en `src/views/EncuestasView.vue` |

**Cómo verificar:** `npm test` (hay pruebas de las tiendas en `tests/tiendas.test.ts`) y, en el navegador, vota una vez (debe salir el comprobante) y recarga: debe mostrar "Ya votaste". Para probarlo de nuevo borra la clave `antifraude:votadas` en Application → Local Storage (el backend igual rechazará con `YA_VOTO` porque la huella ya votó).

---

### Receta 7: cambiar la URL del backend / despliegue

**Desarrollo local**

- `.env` (copia de `.env.example`): `VITE_API_URL=/api`. Déjalo así.
- `vite.config.ts` redirige `/api` a `http://127.0.0.1:3000` (proxy de Vite). Si tu backend corre en otro puerto, cambia el `target` ahí (y reinicia `npm run dev`).
- El backend debe tener `CORS_ORIGIN` con `http://localhost:5173` (valor por defecto).

**Por qué `/api` y no la URL completa:** el refresh token vive en una cookie `SameSite=Strict`; funciona solo si front y API comparten origen. Por eso se usa `/api` y un proxy (en local) o una reescritura (en Vercel).

**Producción (Vercel)**

1. Despliega primero el backend (`backend/vercel.json`) y copia su URL, por ejemplo `https://mi-backend.vercel.app`.
2. En `vercel.json` del frontend, reemplaza `REEMPLAZAR-CON-URL-DEL-BACKEND` en la regla `"/api/(.*)"` → `"https://mi-backend.vercel.app/api/$1"`.
3. En el backend configura `CORS_ORIGIN` con la URL pública del frontend y las demás variables (`backend/README.md`).
4. Despliega el frontend (`npm run build`). `VITE_API_URL` debe seguir en `/api`.
5. Si cambias de base de datos o agregas migraciones, aplícalas con `cd backend && npm run migrar`.

**Cómo verificar:** en el navegador, pestaña Network: las peticiones deben ir a `tu-dominio/api/...` y responder 200. Si ves `No se pudo conectar con el servidor`, la URL del rewrite o el proxy está mal; si hay errores de CORS, revisa `CORS_ORIGIN`.

---

## 4. Errores comunes y dónde se muestran

Todo error del backend llega con la forma `{ error, codigo, correlationId, detalles? }` (tipo `ErrorApi`). `mensajeError()` en `src/services/http.ts` convierte eso en el texto que ve el usuario (si hay `detalles`, los une), y `codigoError()` devuelve el `codigo` para que una tienda decida qué hacer.

| Código / HTTP | Cuándo ocurre | Qué hace el frontend | Dónde se ve |
| --- | --- | --- | --- |
| **401** `NO_AUTORIZADO` (token vencido) | El access token expiró en una petición de admin | El interceptor (`[INTERCEPTOR]`, `src/services/http.ts`) llama a `/auth/refresh` **una sola vez** y repite la petición. Si el refresco falla, limpia la sesión (`alExpirar` en `src/main.ts`) y te manda a `/admin/login?redirect=...` | Normalmente no se ve; terminas en el login (`[VISTA LOGIN]`) |
| **401** en el login ("Correo o clave incorrectos") | Credenciales malas | No se reintenta (las rutas `/auth/` no se refrescan) | `[MENSAJE ERROR]` del formulario de `src/views/AdminLoginView.vue` (`auth.error`) |
| **403** `PROHIBIDO` | Tu rol no tiene el permiso, o la encuesta no es tuya | Se muestra el mensaje | `[MENSAJE ERROR]` del panel (`src/views/AdminView.vue`, `admin.error`) |
| **409** `CONFLICTO_VERSION` | Otro admin cambió la encuesta antes que tú (bloqueo optimista) | `alternarEstado` en `src/stores/admin.ts` recarga la lista y arma un aviso explicando si quedó ABIERTA o CERRADA | `[MENSAJE AVISO]` (caja verde con botón "Entendido") en `AdminView.vue` (`admin.aviso`) |
| **409** `YA_VOTO` | Este dispositivo (huella) ya votó esa encuesta | `enviarVoto` en `src/stores/votante.ts` lo recuerda en `votadas` | La pantalla pasa a `[YA VOTASTE]` en `VotarView.vue` (sin comprobante); el error queda en `votante.error` |
| **403** `RIESGO_ALTO` | El puntaje de riesgo superó `UMBRAL_RIESGO` (navegador automatizado, sin canvas/WebGL, ráfaga de la misma red...) | Se muestra el mensaje | `[MENSAJE ERROR]` del `[FORMULARIO VOTO]` en `VotarView.vue` |
| **403** `RED_NO_PERMITIDA` / `RED_BLOQUEADA` | Tu IP no está en las redes `[CIDR]` de la encuesta, o está bloqueada globalmente | Se muestra el mensaje | `[MENSAJE ERROR]` de `VotarView.vue` |
| **409** `ENCUESTA_CERRADA` | La encuesta se cerró mientras votabas | Se muestra el mensaje | `[MENSAJE ERROR]` de `VotarView.vue` |
| **400** `TOKEN_INVALIDO`, **410** `TOKEN_VENCIDO`, **409** `TOKEN_USADO` | Problemas con el token de voto de un solo uso | Se muestra el mensaje; el usuario puede volver a pulsar el botón (se pide un token nuevo) | `[MENSAJE ERROR]` de `VotarView.vue` |
| **400** `RESPUESTAS_INVALIDAS` | Faltan respuestas o una opción no existe | Se muestra el mensaje | `[MENSAJE ERROR]` de `VotarView.vue` |
| **400** `VALIDACION` | Datos que no pasan Zod (por ejemplo nombre fuera de 3 a 15 caracteres, CIDR inválido) | `mensajeError` agrega el detalle del campo: `Datos no validos: <mensaje>` | `[MENSAJE ERROR]` del panel (`AdminView.vue`) |
| **404** `NO_ENCONTRADO` | Encuesta inexistente, cerrada, o no es tuya (se responde 404 para no revelar que existe) | Se muestra el mensaje | `[MENSAJE ERROR]` de `VotarView.vue` / panel |
| **429** `LIMITE_PETICIONES` | Demasiados intentos por minuto (login, votos, refresh) | Se muestra el mensaje | `[MENSAJE ERROR]` del login o de `VotarView.vue` |
| Sin código (timeout, red caída) | El backend no responde | Los `GET` se reintentan 3 veces con espera (`[REINTENTOS]`: 300, 600 y 1200 ms); luego error | "No se pudo conectar con el servidor" / "El servidor tardo demasiado en responder" en el `[MENSAJE ERROR]` de la pantalla |

**Dónde agregar un error nuevo:** el mensaje y el código los define el backend (`backend/src/utils/AppError.ts` y los servicios). En el frontend solo necesitas tratarlo de forma especial si quieres cambiar el comportamiento: compara `codigoError(e) === 'MI_CODIGO'` en la acción de la tienda (como hace `YA_VOTO` o `CONFLICTO_VERSION`).

---

## 5. Lista de verificación antes de entregar

```bash
cd frontend
npm run typecheck   # vue-tsc: tipos estrictos, sin any
npm test            # pruebas de las tiendas (Vitest)
npm run build       # typecheck + build de producción
```

Si tocaste el backend: `cd backend && npm run typecheck && npm test` y, si agregaste una migración, `npm run migrar`.

Consejo: cuando agregues algo nuevo, deja el mismo encabezado de comentario que tienen los demás archivos (`QUE HACE / COMO FUNCIONA / QUIEN LO USA / SI QUIERES CAMBIAR ALGO`) y etiquetas en mayúsculas sin tildes, para que tu yo del futuro pueda encontrarlo con Cmd + F.
