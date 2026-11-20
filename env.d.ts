/// <reference types="vite/client" />

// =====================================================================
// [TIPOS] [CONFIGURACION] Tipos de las variables de entorno de Vite
//
// QUE HACE: le dice a TypeScript que variables VITE_* existen en import.meta.env.
// COMO FUNCIONA: Vite solo expone al navegador las variables que empiezan con VITE_;
//   su valor sale de frontend/.env. Se leen en src/services/http.ts.
// SI QUIERES CAMBIAR ALGO:
//   - Para agregar una variable nueva -> declara `readonly VITE_NOMBRE?: string` aqui,
//     definela en frontend/.env y leela con import.meta.env.VITE_NOMBRE donde la uses.
//   - Para cambiar la URL del backend -> VITE_API_URL en frontend/.env (ver src/services/http.ts).
// =====================================================================

/** [CONFIGURACION] ImportMetaEnv: VITE_API_URL = URL base de la API (por defecto '/api', ver services/http.ts). */
interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
