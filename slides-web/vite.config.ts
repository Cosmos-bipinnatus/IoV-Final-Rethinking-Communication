import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';

function offlineFileCompatPlugin(): Plugin {
  return {
    name: 'offline-file-compat',
    enforce: 'post',
    transformIndexHtml(html) {
      return html
        .replace(/<script type="module" crossorigin src="([^"]+)"><\/script>/g, '<script defer src="$1"></script>')
        .replace(/<link rel="stylesheet" crossorigin href="([^"]+)">/g, '<link rel="stylesheet" href="$1">');
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), offlineFileCompatPlugin()],
  build: {
    modulePreload: false,
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        format: 'iife',
        name: 'SlidesDeckApp',
        inlineDynamicImports: true,
      },
    },
  },
});
