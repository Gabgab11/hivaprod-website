import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // Relative base keeps the build working on a GitHub Pages project site
  // (gabgab11.github.io/hivaprod-website/) and on a custom domain alike.
  base: './',
  plugins: [react(), tailwindcss()],
  build: {
    target: 'es2022',
    // three.js is intentionally a large chunk; it is lazy-loaded with the
    // scenes and never blocks first paint.
    chunkSizeWarningLimit: 1200,
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        // Keep the heavy 3D runtime out of the initial bundle.
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('three') || id.includes('postprocessing')) return 'three'
            if (id.includes('@react-three')) return 'r3f'
            if (id.includes('gsap')) return 'gsap'
            if (id.includes('framer-motion')) return 'motion'
          }
        },
      },
    },
  },
})
