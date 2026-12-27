import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import App from './App'
import { setServerRoute } from './lib/router'

/** Used only by the build, to write each page's text into its HTML file (see vite.config.ts) */
export function render(route: string) {
  setServerRoute(route)
  return renderToString(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}
