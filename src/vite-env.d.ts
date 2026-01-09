/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_USE_REMOTE_API: string;
  readonly VITE_USE_SQUARE: string;
  readonly VITE_USE_OPENAI: string;
  readonly VITE_DEMO_MODE: string;
  readonly VITE_API_BASE_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}


