import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Emits sw.js with a precache list of every built file, so the whole game
 * (including the generator worker and fonts) works offline after one visit.
 */
function serviceWorker(): Plugin {
  return {
    name: 'murdergrid-sw',
    apply: 'build',
    enforce: 'post',
    generateBundle(_opts, bundle) {
      // Skip source maps and empty chunks (e.g. a CSS-only module), which are never written to disk.
      const files = Object.entries(bundle)
        .filter(([f, b]) => !f.endsWith('.map') && !(b.type === 'chunk' && !b.code.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '').trim()))
        .map(([f]) => f);
      const extra = ['./', 'index.html', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png'];
      const list = JSON.stringify([...new Set([...extra, ...files.map((f) => f)])]);
      const version = Date.now().toString(36);
      const source = `/* MurderGrid service worker (generated at build time) */
const CACHE = 'murdergrid-${version}';
const PRECACHE = ${list};
self.addEventListener('install', (e) => {
  // Cache files one by one so a single missing file can't stop offline play.
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(PRECACHE.map((f) => c.add(f).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('murdergrid-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.match(req, { ignoreSearch: true, ignoreVary: true }).then((hit) => {
      if (hit) return hit;
      return fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => (req.mode === 'navigate' ? caches.match('index.html', { ignoreVary: true }) : Response.error()));
    }),
  );
});
`;
      this.emitFile({ type: 'asset', fileName: 'sw.js', source });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), serviceWorker()],
  worker: { format: 'es' },
  build: { target: 'es2020', chunkSizeWarningLimit: 900 },
  test: { environment: 'node', include: ['tests/**/*.test.ts'], testTimeout: 120000 },
} as any);
