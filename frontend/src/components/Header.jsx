import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { ClipboardList, UserRound, LogIn, UserPlus, LogOut, Menu, X, LayoutList, House } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Header({ notify }) {
  const [open, setOpen] = useState(false)
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const close = () => setOpen(false)

  const handleLogout = async () => {
    await logout()
    close()
    notify?.('Atsijungta sėkmingai.', 'success')
    navigate('/')
  }

  return <header className="site-header">
    <div className="header-inner">
      <Link className="brand" to="/" onClick={close} aria-label="Tyrimas pradinis puslapis">
        <span className="brand-mark"><ClipboardList size={22} /></span><span>Tyrimas</span>
      </Link>
      <button className="menu-button" type="button" aria-label={open ? 'Uždaryti navigaciją' : 'Atverti navigaciją'} aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? <X size={24} /> : <Menu size={24} />}
      </button>
      <nav className={open ? 'main-nav nav-open' : 'main-nav'} aria-label="Pagrindinė navigacija">
        <NavLink to="/" onClick={close}><House size={17} />Pradžia</NavLink>
        <NavLink to="/surveys" onClick={close}><ClipboardList size={17} />Apklausos</NavLink>
        {user && (user.role === 'creator' || user.role === 'admin') && <NavLink to="/my-surveys" onClick={close}><LayoutList size={17} />Mano apklausos</NavLink>}
        {user && <NavLink to="/profile" onClick={close}><UserRound size={17} />Profilis</NavLink>}
        <div className="nav-auth">
          {!user ? <>
            <NavLink className="nav-login" to="/login" onClick={close}><LogIn size={17} />Prisijungti</NavLink>
            <NavLink className="nav-register" to="/register" onClick={close}><UserPlus size={17} />Registruotis</NavLink>
          </> : <button className="nav-logout" type="button" onClick={handleLogout}><LogOut size={17} />Atsijungti</button>}
        </div>
      </nav>
    </div>
  </header>
}
