import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './its.css'
import App from './App.jsx'
// mount the app. StrictMode just double-renders in dev to help catch bugs.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
