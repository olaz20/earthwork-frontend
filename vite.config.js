import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url'

// If your project uses @vitejs/plugin-react-swc, keep that import instead of the one above.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const proxyTarget = env.VITE_API_PROXY_TARGET || 'https://earthwork-api.duckdns.org'

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    server: {
      // Dev only: the browser calls /api/... on localhost and Vite forwards it to the backend.
      // This avoids CORS problems while developing.
      proxy: {
        '/api': { target: proxyTarget, changeOrigin: true, secure: true },
      },
    },
  }
})
