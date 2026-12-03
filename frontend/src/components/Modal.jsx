import { useEffect } from 'react'
import { X } from 'lucide-react'

export default function Modal({ title, onClose, children }) {
  useEffect(() => {
    const handleKey = (event) => event.key === 'Escape' && onClose()
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [onClose])

  return <div className="modal-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
    <section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className="modal-header">
        <h2 id="modal-title">{title}</h2>
        <button className="icon-button" type="button" onClick={onClose} aria-label="Uždaryti modalą"><X size={20} /></button>
      </div>
      <div className="modal-body">{children}</div>
    </section>
  </div>
}
