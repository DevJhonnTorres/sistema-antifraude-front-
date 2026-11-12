// =====================================================================
// [TIENDA PINIA] Persistencia selectiva en localStorage
// Solo se guarda lo que conviene recordar (ej: en que encuestas ya voto este
// navegador). NUNCA se guardan tokens: el access token vive solo en memoria.
// Todo va en try/catch: en modo privado localStorage puede fallar.
// =====================================================================

export const leerPersistido = <T>(clave: string, esValido: (dato: unknown) => dato is T, porDefecto: T): T => {
  try {
    const texto = localStorage.getItem(clave);
    if (!texto) return porDefecto;
    const dato: unknown = JSON.parse(texto);
    return esValido(dato) ? dato : porDefecto;
  } catch {
    return porDefecto;
  }
};

export const guardarPersistido = (clave: string, valor: unknown): void => {
  try {
    localStorage.setItem(clave, JSON.stringify(valor));
  } catch {
    // sin almacenamiento disponible: la app sigue funcionando sin recordar
  }
};
