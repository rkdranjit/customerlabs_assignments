import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'https://webhook.site/52871e02-9f93-4397-bcdb-0e44a92cdc5f',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''), // removes "/api" prefix
      },
    },
  },
})
