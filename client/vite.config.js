import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: '127.0.0.1', // Forces IPv4 host binding
    port: 5173,
    // Allows all tunnel hostnames (localtunnel, ngrok, etc.)
    allowedHosts: true
  }
})
