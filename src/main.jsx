import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import AdminPage from './admin/AdminPage.jsx'

// #admin opens the admin; everything else is the website.
function Root() {
  const [admin, setAdmin] = useState(window.location.hash === '#admin')
  useEffect(() => {
    const onHash = () => setAdmin(window.location.hash === '#admin')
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
