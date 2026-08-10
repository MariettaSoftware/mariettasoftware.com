import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Relative base so the built app works whether it's served from the
// repo root or a subpath like /mariettaonline-beta/ on GitHub Pages.
export default defineConfig({
  base: './',
  plugins: [react()],
})
