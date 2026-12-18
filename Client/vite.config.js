import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    // The browser talks to /api on the same origin; Vite forwards it to the ASP.NET API.
    // Same origin = the HttpOnly auth cookie works with SameSite=Strict and no CORS is needed.
    proxy: {
      '/api': {
        // The ASP.NET API (EnergySaver, https profile in launchSettings.json).
        target: 'https://localhost:7277',
        changeOrigin: true,
        secure: false, // the ASP.NET dev certificate is self-signed
      },
    },
  },
})
