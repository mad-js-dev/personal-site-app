import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// GitHub Pages project site → base must match the repo path.
// Vercel builds get VERCEL=1 and serve at the domain root instead.
export default defineConfig({
  base: process.env.VERCEL ? '/' : '/personal-site-app/',
  plugins: [react(), tailwindcss()],
})
