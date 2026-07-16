import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import AppRoutes from './AppRoutes.jsx';
import { TranslationProvider } from './utils/i18n.js';
import { RouterProvider } from './utils/router.js';
import './index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <TranslationProvider>
      <RouterProvider>
        <AppRoutes />
      </RouterProvider>
    </TranslationProvider>
  </StrictMode>,
);
