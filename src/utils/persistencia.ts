// =====================================================================
// [TIENDA PINIA] Persistencia selectiva en localStorage
//
// QUE HACE: lee y guarda datos pequenios en localStorage de forma segura.
// Solo se guarda lo que conviene recordar (ej: en que encuestas ya voto este
// navegador). NUNCA se guardan tokens: el access token vive solo en memoria.
// Todo va en try/catch: en modo privado localStorage puede fallar.
// COMO FUNCIONA: 1) guardarPersistido serializa a JSON. 2) leerPersistido parsea y
//   valida con un type guard antes de confiar en el dato.
// QUIEN LO USA: stores/votante.ts (clave 'antifraude:votadas').
// SI QUIERES CAMBIAR ALGO:
//   - Para persistir otra tienda -> usa leerPersistido al crear el ref y guardarPersistido en un
//     watch, como en stores/votante.ts; define su propia clave y su type guard.
//   - Para dejar de persistir los votos -> quita el watch en stores/votante.ts.
// =====================================================================

/**
 * [TIENDA PINIA] leerPersistido: lee y valida un valor de localStorage.
 * COMO FUNCIONA: 1) lee `clave`. 2) JSON.parse. 3) pasa por `esValido` (type guard);
 * si el dato fue manipulado o esta roto, devuelve `porDefecto`.
 * RECIBE: clave, esValido, porDefecto. DEVUELVE: el dato valido o porDefecto. ERRORES: nunca lanza.
 * QUIEN LO USA: stores/votante.ts. SI QUIERES CAMBIAR: que se persiste -> ve a stores/votante.ts
 * (CLAVE_PERSISTENCIA, esMapaVotadas y el watch) o a la tienda que quieras persistir.
 */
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

/**
 * [TIENDA PINIA] guardarPersistido: guarda `valor` como JSON en localStorage (ignora fallos silenciosamente).
 * RECIBE: clave, valor. DEVUELVE: nada. NUNCA guardes tokens aqui (ver stores/auth.ts).
 */
export const guardarPersistido = (clave: string, valor: unknown): void => {
  try {
    localStorage.setItem(clave, JSON.stringify(valor));
  } catch {
    // sin almacenamiento disponible: la app sigue funcionando sin recordar
  }
};
