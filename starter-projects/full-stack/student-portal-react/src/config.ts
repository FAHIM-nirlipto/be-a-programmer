// Where the backend lives. Vite exposes only variables that start with VITE_ to browser code.
// Set VITE_API_URL in .env.local (see .env.example) to point at a different server.
export const API_URL: string = (import.meta.env.VITE_API_URL ?? 'http://localhost:8000').replace(
  /\/+$/,
  '',
);

export const DEFAULT_PAGE_SIZE = 10;
