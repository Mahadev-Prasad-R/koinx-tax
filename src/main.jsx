// ─── main.jsx — Application Entry Point ──────────────────────
// This is what Vite loads first. Keep it minimal.
// StrictMode helps catch bugs during development by double-rendering.

import { StrictMode } from 'react'
import { createRoot }  from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
)
