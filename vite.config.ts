import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// GitHub Pages project site → base must match the repo path.
export default defineConfig({
  base: '/personal-site-app/',
  plugins: [react(), tailwindcss()],
})
