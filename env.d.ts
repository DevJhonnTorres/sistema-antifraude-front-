/// <reference types="vite/client" />

// [TIPOS] variables de entorno de Vite
interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
