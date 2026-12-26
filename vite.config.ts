import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // Relative asset paths work on both GitHub Pages and inside the offline Android APK.
  base: './',
  plugins: [react()],
  server: { host: '0.0.0.0' },
  build: { target: 'es2022' },
})
