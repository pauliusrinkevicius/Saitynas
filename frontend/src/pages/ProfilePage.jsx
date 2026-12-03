import { useEffect, useState } from 'react'
import { UserRound } from 'lucide-react'
import { apiRequest } from '../services/api'
import LoadingSpinner from '../components/LoadingSpinner'
import { useAuth } from '../context/AuthContext'

export default function ProfilePage(){
 const {user}=useAuth();const [profile,setProfile]=useState(user);const [loading,setLoading]=useState(true)
 useEffect(()=>{apiRequest('/api/auth/me').then(r=>{if(r.ok)setProfile(r.data.user)}).finally(()=>setLoading(false))},[])
 if(loading)return <LoadingSpinner label="Kraunama paskyra..."/>
 if(!profile)return <div className="error-state"><p>Nepavyko gauti profilio.</p></div>
 return <section><div className="page-heading"><div><p className="eyebrow">Naudotojo paskyra</p><h1>Profilis</h1></div></div><article className="profile-card"><div className="profile-avatar"><UserRound size={34}/></div><dl><div><dt>Vardas</dt><dd>{profile.vardas}</dd></div><div><dt>El. paštas</dt><dd>{profile.email}</dd></div><div><dt>Rolė</dt><dd><span className="role-badge">{profile.role}</span></dd></div>{profile.sukurta&&<div><dt>Paskyra sukurta</dt><dd>{new Date(profile.sukurta).toLocaleString('lt-LT')}</dd></div>}</dl></article></section>
}
