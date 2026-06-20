import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

const originalParse = JSON.parse;
JSON.parse = function(text, reviver) {
  if (text === 'undefined') return undefined;
  return originalParse(text, reviver);
};

try {
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key) {
      const val = localStorage.getItem(key);
      if (val === 'undefined') {
        localStorage.removeItem(key);
      }
    }
  }
} catch (e) {
  console.error("Error clearing local storage", e);
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
