import { useState } from 'react'
import Header from './Header'
import Footer from './Footer'
import Toast from './Toast'
import { ToastContext } from '../context/ToastContext'

export default function Layout({ children }) {
  const [toast, setToast] = useState(null)
  const notify = (message, type = 'error') => {
    setToast({ message, type })
    window.clearTimeout(window.__tyrimasToastTimer)
    window.__tyrimasToastTimer = window.setTimeout(() => setToast(null), 4200)
  }
  return <ToastContext.Provider value={notify}>
    <Header notify={notify} />
    <main className="main-content">{children}</main>
    <Footer />
    <Toast toast={toast} onClose={() => setToast(null)} />
  </ToastContext.Provider>
}
