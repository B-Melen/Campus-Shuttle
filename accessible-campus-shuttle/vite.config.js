import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' makes the built site work from any folder or host
// (GitHub Pages project URL, Netlify, or opening dist/ locally).
export default defineConfig({
  plugins: [react()],
  base: './',
});
