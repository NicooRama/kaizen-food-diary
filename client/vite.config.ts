import {defineConfig} from 'vite'
import {VitePWA, VitePWAOptions} from "vite-plugin-pwa";
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import {fileURLToPath} from 'node:url'

/* La app se sirve bajo este prefijo, también la API (`/food-diary/api`). */
const base = '/food-diary/'

/**
 * PWA instalable: el diario se usa desde el celular apenas se termina de comer.
 * Con `autoUpdate` la versión nueva toma el control pero no recarga la página:
 * se ve en la próxima apertura, nunca en medio de un registro.
 */
const manifestForPlugin: Partial<VitePWAOptions> = {
  registerType: "autoUpdate",
  includeAssets: ["favicon.svg", "favicon.ico", "apple-touch-icon-180x180.png"],
  workbox: {
    maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
    navigateFallback: "index.html",
    navigateFallbackDenylist: [/^\/food-diary\/api\//],
  },
  manifest: {
    name: "Mi diario alimenticio",
    short_name: "Mi diario",
    description: "Registrá lo que comés contra tu dieta, tus hábitos y tu progreso.",
    lang: "es-AR",
    /* Generados desde client/icons/ con `npm run icons`. La maskable no tiene
       esquinas redondeadas: el sistema le aplica su propia forma. */
    icons: [
      {src: "pwa-192x192.png", sizes: "192x192", type: "image/png", purpose: "any"},
      {src: "pwa-512x512.png", sizes: "512x512", type: "image/png", purpose: "any"},
      {src: "maskable-icon-512x512.png", sizes: "512x512", type: "image/png", purpose: "maskable"},
      {src: "favicon.svg", sizes: "any", type: "image/svg+xml", purpose: "any"},
    ],
    theme_color: "#2f9a5b",
    background_color: "#f5f8f5",
    display: "standalone",
    /* Identidad propia: comparte host con otras PWAs (cada una bajo su prefijo). */
    id: base,
    scope: base,
    start_url: `${base}hoy`,
    orientation: "any",
  },
};

// https://vitejs.dev/config/
export default defineConfig({
  base,
  plugins: [react(), tailwindcss(), VitePWA(manifestForPlugin)],
  resolve: {
    // Interop de dependencias CJS de @consus/react-ui con Vite 8 (copiado de
    // stockear, ver cada shim). Anclados: un alias de string matchea por prefijo
    // y reescribiría también los imports internos de los shims.
    alias: [{
      find: /^react-paginate$/,
      replacement: fileURLToPath(new URL('./src/lib/react-paginate/react-paginate.shim.js', import.meta.url)),
    }, {
      find: /^prismjs$/,
      replacement: fileURLToPath(new URL('./src/lib/prismjs/prismjs.shim.js', import.meta.url)),
    }],
  },
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      [`${base}api`]: {
        target: "http://localhost:8091",
        changeOrigin: true,
        secure: false,
      }
    }
  },
})
