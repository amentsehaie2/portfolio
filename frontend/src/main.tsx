import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import { AppRouter } from './app/Router'

const container = document.getElementById('root')!
const app = (
  <StrictMode>
    <AppRouter />
  </StrictMode>
)

// The home page and blog routes are prerendered at build time and hydrated. 404.html is served for any unknown
// URL, so it is rendered fresh on the client instead.
if (container.hasChildNodes() && !container.hasAttribute('data-static-404')) {
  hydrateRoot(container, app)
} else {
  createRoot(container).render(app)
}
