import { Link } from 'react-router-dom'
import { ArrowRight, ClipboardCheck, ShieldCheck, Users } from 'lucide-react'
import heroImage from '../assets/survey-illustration.svg'

export default function HomePage() {
  return <>
    <section className="hero-section">
      <div className="hero-copy">
        <p className="eyebrow">Apklausų valdymo sistema</p>
        <h1>Klausimus pavertkite aiškiais atsakymais.</h1>
        <p className="hero-lead">„Tyrimas“ leidžia kurti apklausas, formuluoti klausimus ir rinkti respondentų pasirinkimus vienoje vietoje.</p>
        <div className="hero-actions"><Link className="button button-primary" to="/surveys">Naršyti apklausas <ArrowRight size={18} /></Link></div>
      </div>
      <img className="hero-image" src={heroImage} alt="Apklausos klausimai ir atsakymų variantai" />
    </section>
    <section className="info-grid" aria-label="Sistema">
      <article><ClipboardCheck size={24} /><h2>Paprasti klausimai</h2><p>Keturi aiškūs atsakymo variantai kiekvienam klausimui.</p></article>
      <article><Users size={24} /><h2>Skirtingos rolės</h2><p>Respondentai, kūrėjai ir administratoriai turi aiškias teises.</p></article>
      <article><ShieldCheck size={24} /><h2>Sauga ir kontrolė</h2><p>Prie veiksmų naudojama JWT autentifikacija ir backend autorizacija.</p></article>
    </section>
  </>
}
