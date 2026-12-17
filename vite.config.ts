import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Bind to the LAN (0.0.0.0) so the dev server is reachable from a phone
  // on the same Wi-Fi, e.g. http://192.168.11.35:5173
  server: {
    host: true,
    port: 5173,
  },
})
