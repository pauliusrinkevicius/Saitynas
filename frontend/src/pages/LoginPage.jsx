import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LogIn } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [busy, setBusy] = useState(false)
  const { login } = useAuth()
  const notify = useToast()
  const navigate = useNavigate()

  const submit = async (event) => {
    event.preventDefault(); setBusy(true)
    const result = await login(form.email, form.password)
    setBusy(false)
    if (result.ok) { notify('Prisijungta sėkmingai.', 'success'); navigate('/surveys') }
    else notify(result.error)
  }
  return <section className="auth-layout">
    <form className="auth-card" onSubmit={submit}>
      <div className="auth-heading"><LogIn size={24} /><div><p className="eyebrow">Paskyra</p><h1>Prisijungimas</h1></div></div>
      <div className="form-field"><label htmlFor="login-email">El. paštas</label><input id="login-email" type="email" required value={form.email} onChange={e => setForm({...form,email:e.target.value})} /></div>
      <div className="form-field"><label htmlFor="login-password">Slaptažodis</label><input id="login-password" type="password" required value={form.password} onChange={e => setForm({...form,password:e.target.value})} /></div>
      <button className="button button-primary button-full" disabled={busy}>{busy ? 'Jungiama...' : 'Prisijungti'}</button>
      <p className="auth-switch">Neturite paskyros? <Link to="/register">Registruotis</Link></p>
    </form>
  </section>
}
