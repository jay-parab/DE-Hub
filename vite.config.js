import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' keeps asset paths relative, so the app works on GitHub Pages
// under any repository name without further configuration.
export default defineConfig({
  base: './',
  plugins: [react()],
});
