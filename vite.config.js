import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
export default defineConfig({
  plugins: [
    tailwindcss(),
  ],
  esbuild: {
    parser: {
      plugins: ['optionalChainingAssign'],
    },
  },
})

// npm update vite vue
