import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './theme.css';
import './styles.css';
import './screen.css';
import './info.css';
import './variants.css';
import { App } from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
