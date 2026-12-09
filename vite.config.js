import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vuetify from 'vite-plugin-vuetify'
import vueDevTools from 'vite-plugin-vue-devtools'
import path from 'path'

// The app calls the backend directly (VITE_API_BASE_URL); the backend allows
// this origin through CORS, so no dev-server proxy is needed.
export default defineConfig({
  server: {
    port: 5173,
    strictPort: true, // fail instead of moving to another port the backend's CORS list doesn't allow
  },
  plugins: [
    vue(),
    vuetify({ autoImport: true }),
    vueDevTools(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
