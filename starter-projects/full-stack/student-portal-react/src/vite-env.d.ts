/// <reference types="vite/client" />

// Declaring our env variables gives autocomplete and type checking for import.meta.env.
interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
