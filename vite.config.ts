import { defineConfig } from 'vite';
import { releaseSource } from './scripts/release-info.mjs';

export default defineConfig({
  define: { __SPREEK_COMMIT__: JSON.stringify(releaseSource().commit) },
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
