import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './theme.css';
import './styles.css';
import './screen.css';
import './info.css';
import './variants.css';
import './chat/chat.css';
import './guide/guide.css';
import { App } from './App';

/* a mouse or tap never takes focus, so the focus ring is only ever for the keyboard */
document.addEventListener('mousedown', (event) => {
  if (!(event.target as Element).closest('button, a, summary, [role="button"]')) return;
  event.preventDefault();
  (document.activeElement as HTMLElement | null)?.blur();
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
