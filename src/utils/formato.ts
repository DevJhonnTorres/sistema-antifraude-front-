// [UTILIDADES] formato de fechas y numeros para mostrar en pantalla

export const formatearFechaCorta = (iso: string): string =>
  new Date(iso).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' });

export const formatearFechaHora = (iso: string): string =>
  new Date(iso).toLocaleString('es-CO', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

export const porcentaje = (parte: number, total: number): number => (total > 0 ? Math.round((parte / total) * 100) : 0);
