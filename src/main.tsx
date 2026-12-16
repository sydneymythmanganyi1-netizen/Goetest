import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

if ('serviceWorker' in navigator) {
  // Unregister legacy /sw.js if cached from an earlier build so Workbox sw takes over cleanly
  navigator.serviceWorker.getRegistrations().then((regs) => {
    regs.forEach((reg) => {
      if (reg.active?.scriptURL.endsWith('/sw.js')) {
        reg.unregister().catch(() => {});
      }
    });
  }).catch(() => {});

  registerSW({
    immediate: true,
    onRegisteredSW(_swUrl, r) {
      if (r) {
        r.update().catch(() => {});
      }
    },
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
