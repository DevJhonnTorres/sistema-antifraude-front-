// =====================================================================
// [HUELLA DIGITAL] [ANTI-FRAUDE] Fingerprinting del dispositivo (Canvas + WebGL + entorno)
//
// QUE HACE: calcula un identificador estable del dispositivo y senales de riesgo
// (navegador automatizado, sin canvas/webgl). La parte "red" (IP y segmento de
// red) la agrega el backend.
// COMO FUNCIONA:
//   1) combina rasgos que cambian poco entre visitas y que varian entre equipos
//      (canvas, WebGL, pantalla, idioma, zona horaria, hardware).
//   2) el resultado es un SHA-256 (hex): el servidor nunca recibe los datos crudos.
//   3) se calcula una sola vez por pestania y se guarda en memoria.
// QUIEN LO USA: stores/votante.ts (enviarVoto) -> lo manda a services/api.ts (solicitarToken, votar).
// SI QUIERES CAMBIAR ALGO:
//   - Para agregar un rasgo a la huella -> edita rasgosEntorno (o huellaCanvas/huellaWebgl) aqui.
//     Cambia el hash de todos: el backend solo compara hashes, no requiere cambios.
//   - Para agregar una senal de riesgo -> edita calcularHuella (objeto `senales`) y TAMBIEN
//     src/types/api.ts (SenalesCliente), backend/src/domain/antifraude.ts (evaluarRiesgo)
//     y backend/src/schemas/index.ts (schema `senales`).
//   - Para que la huella se recalcule en cada voto -> quita la cache `enCache` aqui.
// =====================================================================
import type { SenalesCliente } from '../types/api';

/**
 * [HUELLA DIGITAL] ResultadoHuella: lo que devuelve calcularHuella().
 * huella: hash SHA-256 hex del dispositivo. senales: banderas que el backend
 * usa para puntuar el riesgo (ver SenalesCliente en src/types/api.ts).
 */
export interface ResultadoHuella {
  huella: string;
  senales: SenalesCliente;
}

/**
 * [HUELLA DIGITAL] huellaCanvas: dibuja texto y formas en un <canvas> oculto y
 * devuelve la imagen como data URL (cada GPU/sistema dibuja con pequenias diferencias).
 * COMO FUNCIONA: 1) crea canvas 280x60. 2) dibuja rectangulo, texto dos veces y
 * un circulo con modo 'multiply'. 3) toDataURL().
 * DEVUELVE: string, o null si no hay soporte de canvas o falla (try/catch).
 * SI QUIERES CAMBIAR: el dibujo -> edita aqui (cambia la huella de TODOS los
 * usuarios: quienes ya votaron podrian poder votar otra vez desde el mismo equipo).
 */
const huellaCanvas = (): string | null => {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 280;
    canvas.height = 60;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.textBaseline = 'top';
    ctx.font = '16px "Arial"';
    ctx.fillStyle = '#f60';
    ctx.fillRect(100, 1, 62, 20);
    ctx.fillStyle = '#069';
    ctx.fillText('AntiFraude 🗳️ voto-seguro', 2, 15);
    ctx.fillStyle = 'rgba(102, 204, 0, 0.7)';
    ctx.fillText('AntiFraude 🗳️ voto-seguro', 4, 17);
    ctx.globalCompositeOperation = 'multiply';
    ctx.beginPath();
    ctx.arc(50, 30, 20, 0, Math.PI * 2);
    ctx.fill();
    return canvas.toDataURL();
  } catch {
    return null;
  }
};

/**
 * [HUELLA DIGITAL] huellaWebgl: fabricante y modelo de la tarjeta grafica + limites del driver.
 * COMO FUNCIONA: 1) abre un contexto 'webgl'. 2) lee vendor/renderer (con la
 * extension WEBGL_debug_renderer_info si existe), tamanos maximos, version de
 * GLSL y extensiones. 3) los une con '|'.
 * DEVUELVE: string, o null si no hay WebGL o falla.
 * SI QUIERES CAMBIAR: que parametros entran -> edita el arreglo `partes` aqui.
 */
const huellaWebgl = (): string | null => {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl');
    if (!gl) return null;
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const partes = [
      info ? String(gl.getParameter(info.UNMASKED_VENDOR_WEBGL)) : String(gl.getParameter(gl.VENDOR)),
      info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : String(gl.getParameter(gl.RENDERER)),
      String(gl.getParameter(gl.MAX_TEXTURE_SIZE)),
      String(gl.getParameter(gl.MAX_RENDERBUFFER_SIZE)),
      String(gl.getParameter(gl.SHADING_LANGUAGE_VERSION)),
      (gl.getSupportedExtensions() ?? []).join(','),
    ];
    return partes.join('|');
  } catch {
    return null;
  }
};

/**
 * [HUELLA DIGITAL] rasgosEntorno: rasgos del entorno (pantalla, idioma, zona horaria, hardware).
 * DEVUELVE: arreglo de strings que se mezclan en el hash.
 * SI QUIERES CAMBIAR: para AGREGAR UNA SENAL A LA HUELLA (un rasgo mas del
 * dispositivo) agregalo a este arreglo (solo cambia el hash). Para agregar una
 * SENAL DE RIESGO (booleano que el servidor puntua) ve a calcularHuella (abajo),
 * SenalesCliente en src/types/api.ts, y en el backend SenalesCliente/evaluarRiesgo
 * en backend/src/domain/antifraude.ts y el schema `senales` en backend/src/schemas/index.ts.
 */
const rasgosEntorno = (): string[] => {
  const nav = navigator as Navigator & { deviceMemory?: number };
  return [
    nav.userAgent,
    nav.language,
    (nav.languages ?? []).join(','),
    String(nav.hardwareConcurrency ?? ''),
    String(nav.deviceMemory ?? ''),
    String(nav.maxTouchPoints ?? 0),
    `${screen.width}x${screen.height}x${screen.colorDepth}`,
    String(window.devicePixelRatio),
    Intl.DateTimeFormat().resolvedOptions().timeZone,
    String(new Date().getTimezoneOffset()),
  ];
};

/**
 * [HUELLA DIGITAL] sha256Hex: SHA-256 de un texto, en hexadecimal (64 caracteres).
 * Usa crypto.subtle (requiere HTTPS o localhost). Asi el servidor nunca recibe los datos crudos.
 */
const sha256Hex = async (texto: string): Promise<string> => {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texto));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('');
};

// [HUELLA DIGITAL] [CACHE] se calcula una sola vez por pestania (es costosa)
let enCache: Promise<ResultadoHuella> | null = null;

/**
 * [HUELLA DIGITAL] calcularHuella: huella del dispositivo + senales de riesgo.
 * COMO FUNCIONA: 1) si ya hay resultado en `enCache`, lo devuelve. 2) si no,
 * calcula canvas, webgl y rasgos del entorno y los une con '||'. 3) aplica SHA-256.
 * 4) arma las senales (canvas/webgl disponibles, webdriver, zona horaria).
 * RECIBE: nada. DEVUELVE: Promise<ResultadoHuella>. ERRORES: canvas/webgl fallidos
 * no lanzan (se usan 'sin-canvas'/'sin-webgl'); sha256Hex puede fallar sin HTTPS.
 * QUIEN LO USA: stores/votante.ts (enviarVoto), paso 1 del voto.
 * SI QUIERES CAMBIAR: para agregar una senal nueva -> agrega el campo al objeto
 * `senales` aqui, a SenalesCliente (src/types/api.ts) y, en el backend,
 * backend/src/domain/antifraude.ts (interfaz + puntaje en evaluarRiesgo) y
 * backend/src/schemas/index.ts (z.object `senales`; si no, el backend rechaza el campo).
 */
export const calcularHuella = (): Promise<ResultadoHuella> => {
  enCache ??= (async () => {
    const canvas = huellaCanvas();
    const webgl = huellaWebgl();
    const huella = await sha256Hex([canvas ?? 'sin-canvas', webgl ?? 'sin-webgl', ...rasgosEntorno()].join('||'));
    return {
      huella,
      senales: {
        canvas: canvas !== null,
        webgl: webgl !== null,
        // [ANTI-FRAUDE] true en navegadores controlados por Selenium/Puppeteer/Playwright
        webdriver: navigator.webdriver === true,
        zonaHoraria: Intl.DateTimeFormat().resolvedOptions().timeZone,
      },
    };
  })();
  return enCache;
};
