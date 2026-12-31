import { defineConfig } from 'vite';

// base: './' keeps asset paths relative, so the built game also works when it
// is wrapped for Android later (Capacitor / Cordova / WebView).
export default defineConfig({
  base: './',
  server: {
    host: true,
    port: 3000,
  },
  build: {
    outDir: 'dist',
    chunkSizeWarningLimit: 1600,
  },
});
