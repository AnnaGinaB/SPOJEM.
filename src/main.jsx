import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import AdminPage from './admin/AdminPage.jsx'
import AdminBar from './admin/AdminBar.jsx'
import { AdminProvider } from './admin/AdminContext.jsx'

// #admin (or a password-reset link, ?reset=1) opens the login; everything else is the website.
// A signed-in admin edits the website itself.
const isAdminUrl = () =>
  window.location.hash === '#admin' || new URLSearchParams(window.location.search).has('reset')

function Root() {
  const [admin, setAdmin] = useState(isAdminUrl)
  useEffect(() => {
    const onHash = () => {
      // leaving the login page for the site: drop ?reset=1 so it doesn't send us back
      if (window.location.hash !== '#admin' && window.location.search) {
        window.history.replaceState(null, '', window.location.pathname + window.location.hash)
      }
      setAdmin(isAdminUrl())
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  return admin ? (
    <AdminPage />
  ) : (
    <>
      <App />
      <AdminBar />
    </>
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AdminProvider>
      <Root />
    </AdminProvider>
  </StrictMode>,
)
