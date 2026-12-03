import { CheckCircle2, CircleAlert, X } from 'lucide-react'

export default function Toast({ toast, onClose }) {
  if (!toast) return null
  const success = toast.type === 'success'
  return <div className={`toast ${success ? 'toast-success' : 'toast-error'}`} role="status">
    {success ? <CheckCircle2 size={20} /> : <CircleAlert size={20} />}
    <span>{toast.message}</span>
    <button type="button" onClick={onClose} aria-label="Uždaryti pranešimą"><X size={16} /></button>
  </div>
}
