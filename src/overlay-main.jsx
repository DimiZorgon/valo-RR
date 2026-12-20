import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import OverlayPage from './OverlayPage.jsx';
import './index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <OverlayPage />
  </StrictMode>
);
