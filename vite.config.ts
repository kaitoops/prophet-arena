import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true
  },
  build: {
    sourcemap: false,
    outDir: 'build',
    minify: 'esbuild',
    base: '/ProphetArena'
  }
})