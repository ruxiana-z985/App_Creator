import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

// Register local offline-first service worker (D009 / D010)
registerSW({ immediate: true });

createRoot(document.getElementById('root')!).render(<App />);
