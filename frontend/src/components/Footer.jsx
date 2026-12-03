import { Link } from 'react-router-dom'
import { API_BASE_URL } from '../services/api'

export default function Footer() {
  return <footer className="site-footer">
    <div className="footer-inner">
      <div><strong>Tyrimas</strong><p>Apgautos apklausų sistema ir REST API laboratoriniam darbui.</p></div>
      <nav aria-label="Puslapio nuorodos">
        <Link to="/surveys">Apklausos</Link>
        <Link to="/login">Prisijungti</Link>
        <a href={`${API_BASE_URL}/api-docs`} target="_blank" rel="noreferrer">API dokumentacija</a>
      </nav>
    </div>
  </footer>
}
