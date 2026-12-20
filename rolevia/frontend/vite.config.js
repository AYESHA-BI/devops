import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    allowedHosts: [
      '58e17e5ed162b8d4-1-5173.papa.r.killercoda.com'
    ]
  }
})
