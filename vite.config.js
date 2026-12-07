import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Keep the existing REACT_APP_* variable names (local .env and CI secrets)
  envPrefix: ['VITE_', 'REACT_APP_'],
  server: {
    port: 3000,
    open: true,
  },
  build: {
    // firebase.json serves from "build"
    outDir: 'build',
  },
});
