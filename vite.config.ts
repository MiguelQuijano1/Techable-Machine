import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' permite desplegar en GitHub Pages sin importar el nombre del repo.
// TensorFlow.js se carga bajo demanda, por eso sus chunks son grandes.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { chunkSizeWarningLimit: 1500 },
})
