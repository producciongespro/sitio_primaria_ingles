import crypto from 'node:crypto';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Generates a selective App Shell Service Worker (`dist/sw.js`) at build time.
 * - Precaches ONLY the lightweight App Shell (HTML, entry JS/CSS, core icons).
 * - Runtime-caches hashed `/assets/*` chunks (CacheFirst) and `/img/*` + `/Tips/*`
 *   thumbnails (StaleWhileRevalidate, capped at 150 entries).
 * - Explicitly bypasses heavy `/data/*` (~933 MB) and `/audio/*` (~24 MB) files.
 */
function appShellServiceWorkerPlugin() {
  return {
    name: 'app-shell-sw',
    apply: 'build',
    generateBundle(_options, bundle) {
      const entryAssets = [];
      for (const [fileName, output] of Object.entries(bundle)) {
        if (output.type === 'chunk' && output.isEntry) {
          entryAssets.push(`./${fileName}`);
        } else if (output.type === 'asset' && fileName.endsWith('.css')) {
          entryAssets.push(`./${fileName}`);
        }
      }

      const versionHash = crypto
        .createHash('sha256')
        .update(Object.keys(bundle).sort().join('|'))
        .digest('hex')
        .slice(0, 10);

      const shellAssets = [
        './',
        './index.html',
        './manifest.webmanifest',
        './img/logo.png',
        './img/ico.jpg',
        './img/audio.png',
        './img/img_documento.png',
        ...entryAssets
      ];

      const swSource = `// Auto-generated Selective App Shell Service Worker
const SHELL_VERSION = '${versionHash}';
const SHELL_CACHE = 'primaria-ingles-shell-' + SHELL_VERSION;
const ASSETS_CACHE = 'primaria-ingles-assets-' + SHELL_VERSION;
const IMAGES_CACHE = 'primaria-ingles-images-v1';
const MAX_IMAGE_ENTRIES = 150;

const SHELL_ASSETS = ${JSON.stringify(shellAssets, null, 2)};

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) => cache.addAll(SHELL_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  const validCaches = new Set([SHELL_CACHE, ASSETS_CACHE, IMAGES_CACHE]);
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => !validCaches.has(key))
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

async function trimCache(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length > maxEntries) {
    const excess = keys.length - maxEntries;
    await Promise.all(keys.slice(0, excess).map((key) => cache.delete(key)));
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const scopePath = new URL(self.registration.scope).pathname;
  const relPath = url.pathname.startsWith(scopePath)
    ? url.pathname.slice(scopePath.length)
    : url.pathname.replace(/^\\//, '');

  // NEVER intercept or cache heavy media/document directories (data/* ~933MB, audio/* ~24MB)
  if (relPath.startsWith('data/') || relPath.startsWith('audio/')) {
    return;
  }

  // Navigation requests: NetworkFirst with instant App Shell fallback
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(SHELL_CACHE).then((cache) => cache.put('./index.html', copy));
          }
          return response;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Hashed Vite chunks (assets/*): CacheFirst (immutable)
  if (relPath.startsWith('assets/')) {
    event.respondWith(
      caches.open(ASSETS_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;
        const response = await fetch(request);
        if (response.ok) {
          cache.put(request, response.clone());
        }
        return response;
      })
    );
    return;
  }

  // Thumbnails & tips images (img/*, Tips/*): StaleWhileRevalidate with cap
  if (relPath.startsWith('img/') || relPath.startsWith('Tips/')) {
    event.respondWith(
      caches.open(IMAGES_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        const networkPromise = fetch(request)
          .then((response) => {
            if (response.ok) {
              cache.put(request, response.clone()).then(() => trimCache(IMAGES_CACHE, MAX_IMAGE_ENTRIES));
            }
            return response;
          })
          .catch(() => cached);
        return cached || networkPromise;
      })
    );
  }
});
`;

      this.emitFile({
        type: 'asset',
        fileName: 'sw.js',
        source: swSource
      });
    }
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  base: './',
  plugins: [react(), appShellServiceWorkerPlugin()]
});
