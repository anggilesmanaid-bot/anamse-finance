import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

registerSW({immediate: true});

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  const preventGesture = (e: Event) => {
    e.preventDefault();
  };

  document.addEventListener('gesturestart', preventGesture, {passive: false});
  document.addEventListener('gesturechange', preventGesture, {passive: false});
  document.addEventListener('gestureend', preventGesture, {passive: false});

  const preventMultiTouchZoom = (e: TouchEvent) => {
    if (e.touches.length > 1) {
      e.preventDefault();
    }
  };

  document.addEventListener('touchstart', preventMultiTouchZoom, {passive: false});
  document.addEventListener('touchmove', preventMultiTouchZoom, {passive: false});

  window.addEventListener(
    'wheel',
    (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
      }
    },
    {passive: false}
  );

  window.addEventListener('keydown', (e: KeyboardEvent) => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as {standalone?: boolean}).standalone === true;
    if (!isStandalone) return;
    if ((e.ctrlKey || e.metaKey) && (e.key === '+' || e.key === '=' || e.key === '-' || e.key === '_' || e.key === '0')) {
      e.preventDefault();
    }
  });
}

createRoot(document.getElementById('root')!).render(<App />);
