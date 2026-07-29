import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { vocs } from 'vocs/vite';

export default defineConfig({
  optimizeDeps: {
    // Mermaid is loaded asynchronously by Vocs, so Vite's startup scan cannot
    // otherwise convert all of Mermaid's CommonJS dependencies for development.
    include: ['mermaid'],
  },
  plugins: [react(), vocs()],
});
