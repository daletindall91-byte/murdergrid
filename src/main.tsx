import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './ui/styles.css';
import { App } from './ui/App';

// Fonts: bundled by default; the hosted build (VITE_CDN_FONTS=1) loads the
// same @fontsource files from jsDelivr instead.
if (import.meta.env.VITE_CDN_FONTS === '1') {
  const base = 'https://cdn.jsdelivr.net/npm/@fontsource';
  const sheets = ['cinzel@5.3.1/latin-600.css', 'cinzel@5.3.1/latin-700.css', 'cormorant-garamond@5.3.1/latin-500.css', 'cormorant-garamond@5.3.1/latin-600.css', 'cormorant-garamond@5.3.1/latin-700.css', 'cormorant-garamond@5.3.1/latin-500-italic.css', 'atkinson-hyperlegible@5.3.1/latin-400.css', 'atkinson-hyperlegible@5.3.1/latin-700.css', 'opendyslexic@5.3.1/latin-400.css', 'opendyslexic@5.3.1/latin-700.css', 'caveat@5.3.1/latin-500.css', 'caveat@5.3.1/latin-700.css'];
  for (const s of sheets) {
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = `${base}/${s}`;
    document.head.appendChild(l);
  }
} else {
  void import('./fonts');
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Offline support / installability. Registration is skipped or refused in
// sandboxed viewers, which is harmless: the game still runs fully.
const isNativeApp = !!(window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.();
if (isNativeApp) {
  document.body.classList.add('native-app');
  // dark status bar to match the game
  void import('@capacitor/status-bar')
    .then(({ StatusBar, Style }) => Promise.all([StatusBar.setStyle({ style: Style.Dark }), StatusBar.setBackgroundColor({ color: '#14110e' })]))
    .catch(() => {});
}

if (!isNativeApp && 'serviceWorker' in navigator && import.meta.env.PROD && window.isSecureContext) {
  window.addEventListener('load', () => {
    try {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    } catch {
      /* ignore */
    }
  });
}
