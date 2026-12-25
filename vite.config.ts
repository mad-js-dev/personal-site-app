import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// vite.config runs in Node but the app tsconfig has no @types/node — declare just the shape used here.
declare const process: { env: Record<string, string | undefined> }

// GitHub Pages project site → base must match the repo path.
// Vercel builds get VERCEL=1 and serve at the domain root instead.
export default defineConfig({
  base: process.env.VERCEL ? '/' : '/personal-site-app/',
  plugins: [react(), tailwindcss()],
})
