import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    allowedHosts: [
      'd3bfba359aef976b-1-5173.papa.r.killercoda.com'
    ]
  }
})
