// =====================================================================
// [HUELLA DIGITAL] Fingerprinting del dispositivo (Canvas + WebGL + entorno)
// Combina rasgos que cambian poco entre visitas y que varian entre equipos.
// El resultado es un SHA-256 (hex): el servidor nunca recibe los datos crudos.
// La parte "red" (IP y segmento de red) la agrega el backend.
// =====================================================================
import type { SenalesCliente } from '../types/api';

export interface ResultadoHuella {
  huella: string;
  senales: SenalesCliente;
}

// [HUELLA DIGITAL] Canvas: cada GPU/sistema dibuja el texto con pequenias diferencias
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

// [HUELLA DIGITAL] WebGL: fabricante y modelo de la tarjeta grafica + limites del driver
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

// [HUELLA DIGITAL] rasgos del entorno (pantalla, idioma, zona horaria, hardware)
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

const sha256Hex = async (texto: string): Promise<string> => {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texto));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('');
};

// [HUELLA DIGITAL] se calcula una sola vez por pestania (es costosa)
let enCache: Promise<ResultadoHuella> | null = null;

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
