import { copyFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import { GUIDES } from './src/guides-data.js';

const root = dirname(fileURLToPath(import.meta.url));

const guideInputs = Object.fromEntries(
  GUIDES.map((guide) => [guide.slug, resolve(root, 'guides', guide.slug, 'index.html')])
);

function licensesCleanUrl() {
  const rewrite = (req, _res, next) => {
    const url = req.url || '';
    const prefixes = ['/pdf-local/third-party-licenses', '/third-party-licenses'];
    for (const prefix of prefixes) {
      if (url === prefix || url.startsWith(`${prefix}?`)) {
        req.url = url.replace(prefix, `${prefix}/`);
        break;
      }
    }
    next();
  };
  return {
    name: 'licenses-clean-url',
    configureServer(server) {
      server.middlewares.use(rewrite);
    },
    configurePreviewServer(server) {
      server.middlewares.use(rewrite);
    },
    closeBundle() {
      const built = resolve(root, 'dist', 'third-party-licenses', 'index.html');
      if (existsSync(built)) copyFileSync(built, resolve(root, 'dist', 'third-party-licenses.html'));
    }
  };
}

export default defineConfig({
  base: '/pdf-local/',
  root: '.',
  publicDir: 'public',
  appType: 'mpa',
  plugins: [licensesCleanUrl()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,
    rollupOptions: {
      input: {
        main: resolve(root, 'index.html'),
        licenses: resolve(root, 'third-party-licenses', 'index.html'),
        ...guideInputs
      }
    }
  },
  server: {
    host: '127.0.0.1',
    port: 4173,
    strictPort: true
  },
  preview: {
    host: '127.0.0.1',
    port: 4173,
    strictPort: true
  },
  optimizeDeps: {
    include: ['pdf-lib', 'pdfjs-dist']
  }
});
