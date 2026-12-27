import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { currentRoute } from './lib/router'

const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <App />
  </StrictMode>
)

// Built pages already contain their text, so React only takes over. The exceptions: development, and old links that redirect.
if (root.dataset.route === currentRoute() || (root.dataset.route === '404' && root.firstChild)) hydrateRoot(root, app)
else {
  root.textContent = ''
  createRoot(root).render(app)
}
