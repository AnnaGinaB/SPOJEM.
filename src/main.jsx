import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import AdminPage from './admin/AdminPage.jsx'

// #admin (or a password-reset link, ?reset=1) opens the admin; everything else is the website.
const isAdminUrl = () =>
  window.location.hash === '#admin' || new URLSearchParams(window.location.search).has('reset')

function Root() {
  const [admin, setAdmin] = useState(isAdminUrl)
  useEffect(() => {
    const onHash = () => setAdmin(isAdminUrl())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  return admin ? <AdminPage /> : <App />
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Root />
  </StrictMode>,
)
