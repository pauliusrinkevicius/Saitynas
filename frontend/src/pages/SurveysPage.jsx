import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Plus, Eye, CalendarDays, Edit3, Trash2 } from 'lucide-react'
import { apiRequest } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import LoadingSpinner from '../components/LoadingSpinner'
import Modal from '../components/Modal'

export default function SurveysPage({ manage = false }) {
  const { user } = useAuth()
  const notify = useToast()
  const [items, setItems] = useState([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState({ pavadinimas: '', aprasymas: '' })
  const canManage = user && (user.role === 'creator' || user.role === 'admin')

  const load = async () => {
    setLoading(true); setError('')
    const result = await apiRequest(`/api/apklausos?page=${page}&limit=${manage ? 100 : 9}&pavadinimas=${encodeURIComponent(search)}`)
    setLoading(false)
    if (result.ok) {
      const list = result.data.data || []
      setItems(manage ? list.filter(item => item.canManage) : list)
      setTotalPages(result.data.totalPages || 1)
    } else setError(result.error)
  }

  useEffect(() => { load() }, [page])

  const searchSubmit = (event) => {
    event.preventDefault(); setPage(1)
    if (page === 1) load()
  }
  const openCreate = () => { setForm({ pavadinimas: '', aprasymas: '' }); setModal({ type: 'survey' }) }
  const openEdit = (item) => { setForm({ pavadinimas: item.pavadinimas, aprasymas: item.aprasymas || '' }); setModal({ type: 'survey', item }) }
  const saveSurvey = async (event) => {
    event.preventDefault(); const item = modal.item
    const result = await apiRequest(item ? `/api/apklausos/${item.id}` : '/api/apklausos', { method: item ? 'PUT' : 'POST', body: JSON.stringify(form) })
    if (result.ok) { notify(item ? 'Apklausa atnaujinta.' : 'Apklausa sukurta.', 'success'); setModal(null); load() } else notify(result.error)
  }
  const askDelete = (item) => setModal({ type: 'delete', item })
  const deleteSurvey = async () => {
    const result = await apiRequest(`/api/apklausos/${modal.item.id}`, { method: 'DELETE' })
    if (result.ok) { notify('Apklausa ištrinta.', 'success'); setModal(null); load() } else notify(result.error)
  }

  return <section>
    <div className="page-heading">
      <div><p className="eyebrow">Duomenų sąrašas</p><h1>{manage ? 'Mano apklausos' : 'Apklausos'}</h1></div>
      {manage && canManage && <button className="button button-primary" type="button" onClick={openCreate}><Plus size={18}/>Sukurti apklausą</button>}
    </div>
    <form className="search-bar" onSubmit={searchSubmit}><label htmlFor="survey-search" className="sr-only">Ieškoti apklausos</label><Search size={19}/><input id="survey-search" type="search" placeholder="Ieškoti pagal pavadinimą" value={search} onChange={event => setSearch(event.target.value)} /><button className="button button-secondary" type="submit">Ieškoti</button></form>
    {loading ? <LoadingSpinner label="Įkeliamos apklausos..." /> : error ? <div className="error-state"><p>{error}</p><button className="button button-secondary" onClick={load}>Bandyti dar kartą</button></div> : items.length === 0 ? <div className="empty-state"><h2>Apklausų nerasta</h2><p>Keiskite paiešką arba sukurkite pirmą apklausą.</p></div> : <>
      <div className="survey-grid">{items.map(item => <article className="survey-card" key={item.id}><div className="card-accent"/><div className="survey-card-body"><h2>{item.pavadinimas}</h2><p>{item.aprasymas || 'Aprašymas nepateiktas.'}</p>{item.sukurta && <span className="date"><CalendarDays size={15}/>{new Date(item.sukurta).toLocaleDateString('lt-LT')}</span>}<div className="card-actions"><Link className="button button-secondary" to={`/surveys/${item.id}`}><Eye size={17}/>Peržiūrėti</Link>{manage && item.canManage && <><button className="icon-button" type="button" onClick={() => openEdit(item)} aria-label="Redaguoti apklausą"><Edit3 size={18}/></button><button className="icon-button icon-danger" type="button" onClick={() => askDelete(item)} aria-label="Ištrinti apklausą"><Trash2 size={18}/></button></>}</div></div></article>)}</div>
      <div className="pagination"><button className="button button-secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>Ankstesnis</button><span>{page} / {totalPages}</span><button className="button button-secondary" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Kitas</button></div>
    </>}
    {modal && modal.type === 'survey' && <Modal title={modal.item ? 'Redaguoti apklausą' : 'Nauja apklausa'} onClose={() => setModal(null)}><form onSubmit={saveSurvey}><div className="form-field"><label htmlFor="survey-title">Pavadinimas</label><input id="survey-title" type="text" required value={form.pavadinimas} onChange={event => setForm({ ...form, pavadinimas: event.target.value })}/></div><div className="form-field"><label htmlFor="survey-description">Aprašymas</label><textarea id="survey-description" rows="4" value={form.aprasymas} onChange={event => setForm({ ...form, aprasymas: event.target.value })}/></div><div className="modal-actions"><button className="button button-secondary" type="button" onClick={() => setModal(null)}>Atšaukti</button><button className="button button-primary" type="submit">Išsaugoti</button></div></form></Modal>}
    {modal && modal.type === 'delete' && <Modal title="Ištrinti apklausą" onClose={() => setModal(null)}><p>Ar tikrai norite ištrinti „{modal.item.pavadinimas}“? Klausimai ir atsakymai taip pat bus pašalinti.</p><div className="modal-actions"><button className="button button-secondary" onClick={() => setModal(null)}>Atšaukti</button><button className="button button-danger" onClick={deleteSurvey}>Ištrinti</button></div></Modal>}
  </section>
}