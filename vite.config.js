import { defineConfig } from 'vite';

export default defineConfig(({ mode }) => ({
  base: mode === 'development' ? '/' : '/Desertification_website/',
  server: {
    port: 3000,
    open: false,
    host: true
  },
  build: {
    outDir: 'docs',
    target: 'esnext'
  }
}));
