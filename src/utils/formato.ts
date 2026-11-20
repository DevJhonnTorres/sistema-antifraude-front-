// =====================================================================
// [UTILIDADES] Formato de fechas y numeros para mostrar en pantalla
//
// QUE HACE: funciones puras que convierten datos del backend en texto legible.
// COMO FUNCIONA: 1) fechas con toLocaleDateString/toLocaleString en es-CO.
//   2) porcentaje redondea y protege contra total = 0.
// QUIEN LO USA: vistas y componentes (tabla de auditoria, tarjetas, resultados) en src/views y src/components.
// SI QUIERES CAMBIAR ALGO:
//   - Para cambiar el idioma de las fechas -> edita 'es-CO' en ambas funciones de fecha (aqui).
//   - Para cambiar que campos de la fecha se ven -> edita las opciones de formatearFechaCorta/Hora (aqui).
// =====================================================================

/**
 * [UTILIDADES] formatearFechaCorta: fecha ISO -> "5 nov 2026" (idioma es-CO).
 * RECIBE: iso (string de fecha). DEVUELVE: string. ERRORES: con fecha invalida da "Invalid Date".
 * SI QUIERES CAMBIAR: el idioma o el formato -> edita 'es-CO' y las opciones aqui.
 */
export const formatearFechaCorta = (iso: string): string =>
  new Date(iso).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' });

/**
 * [UTILIDADES] formatearFechaHora: fecha ISO -> fecha y hora completas con segundos (es-CO).
 * QUIEN LO USA: tabla de auditoria. SI QUIERES CAMBIAR: quita `second` para mostrar solo hasta el minuto.
 */
export const formatearFechaHora = (iso: string): string =>
  new Date(iso).toLocaleString('es-CO', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

/**
 * [UTILIDADES] porcentaje: parte/total como entero redondeado (0 si total es 0, evita dividir entre cero).
 * QUIEN LO USA: barras de resultados. SI QUIERES CAMBIAR: para decimales quita Math.round y redondea a mano.
 */
export const porcentaje = (parte: number, total: number): number => (total > 0 ? Math.round((parte / total) * 100) : 0);
