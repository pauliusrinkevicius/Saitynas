import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { UserPlus } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

export default function RegisterPage() {
  const [form, setForm] = useState({ vardas: '', email: '', password: '', role: 'respondent' })
  const [busy, setBusy] = useState(false)
  const { register } = useAuth(); const notify = useToast(); const navigate = useNavigate()
  const submit = async event => {
    event.preventDefault()
    if (form.password.length < 12) { notify('Slaptažodis turi būti bent 12 simbolių.'); return }
    setBusy(true); const result = await register(form); setBusy(false)
    if (result.ok) { notify('Paskyra sukurta. Dabar galite prisijungti.', 'success'); navigate('/login') }
    else notify(result.error)
  }
  return <section className="auth-layout"><form className="auth-card" onSubmit={submit}>
    <div className="auth-heading"><UserPlus size={24} /><div><p className="eyebrow">Nauja paskyra</p><h1>Registracija</h1></div></div>
    <div className="form-field"><label htmlFor="reg-name">Vardas</label><input id="reg-name" type="text" required value={form.vardas} onChange={e => setForm({...form,vardas:e.target.value})} /></div>
    <div className="form-field"><label htmlFor="reg-email">El. paštas</label><input id="reg-email" type="email" required value={form.email} onChange={e => setForm({...form,email:e.target.value})} /></div>
    <div className="form-field"><label htmlFor="reg-password">Slaptažodis</label><input id="reg-password" type="password" minLength="12" required value={form.password} onChange={e => setForm({...form,password:e.target.value})} /><small>Mažiausiai 12 simbolių.</small></div>
    <div className="form-field"><label htmlFor="reg-role">Rolė</label><select id="reg-role" value={form.role} onChange={e => setForm({...form,role:e.target.value})}><option value="respondent">Respondentas</option><option value="creator">Kūrėjas</option></select></div>
    <button className="button button-primary button-full" disabled={busy}>{busy ? 'Kuriama...' : 'Sukurti paskyrą'}</button>
    <p className="auth-switch">Jau turite paskyrą? <Link to="/login">Prisijungti</Link></p>
  </form></section>
}
