import { defineConfig } from 'vite';

export default defineConfig({
  root: '.',
  base: '/',
  publicDir: 'public',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: true,
    minify: 'esbuild',
  },
  server: {
    port: 5173,
    open: false,
  },
  resolve: {
    alias: {
      '@': '/src',
      '@content': '/content',
      '@art': '/art',
    },
  },
});
