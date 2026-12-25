/// <reference types="vite/client" />

interface ImportMetaEnv {
    VITE_RUSTY_API_BASE_URL: string
    VITE_GOOGLE_CLIENT_ID?: string
}

interface ImportMeta {
    env: ImportMetaEnv
}