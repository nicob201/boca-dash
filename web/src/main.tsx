import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <h1 className="p-6 font-condensed text-4xl font-bold">Boca <span className="text-gold">Dash</span></h1>
  </StrictMode>,
);
