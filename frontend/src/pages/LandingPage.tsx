import { ArrowRight, CalendarCheck2, FlaskConical, Pill, Stethoscope } from 'lucide-react'
import { Link } from 'react-router-dom'

const modules = [
  {
    number: 'MOD-01',
    title: 'Find a specialist',
    description: 'Explore doctors by specialty, experience, and consultation fee.',
    status: 'ACTIVE',
    icon: Stethoscope,
  },
  {
    number: 'MOD-02',
    title: 'Book appointments',
    description: 'Choose a date and reserve an available 30-minute consultation.',
    status: 'ACTIVE',
    icon: CalendarCheck2,
  },
  {
    number: 'MOD-03',
    title: 'Diagnostics',
    description: 'Lab orders, specimen tracking, and report delivery.',
    status: 'COMING SOON',
    icon: FlaskConical,
  },
  {
    number: 'MOD-04',
    title: 'Pharmacy',
    description: 'Digital prescriptions, live medicine inventory, and orders.',
    status: 'COMING SOON',
    icon: Pill,
  },
]

export function LandingPage() {
  return (
    <div className="landing-page">
      <header className="landing-header">
        <Link to="/" className="brand-lockup">
          <span className="brand-mark"><Stethoscope size={19} /></span>
          <span>MediCare</span>
          <span className="brand-version">SYS // V1.0</span>
        </Link>
        <nav className="landing-nav" aria-label="Public navigation">
          <a href="#modules">Care modules</a>
          <Link className="button button-outline-light" to="/login">Sign in</Link>
          <Link className="button button-cream" to="/register">Register patient</Link>
        </nav>
      </header>

      <main>
        <section className="landing-hero blueprint-grid">
          <div className="hero-copy">
            <span className="eyebrow eyebrow-light">ROLE-BASED CLINICAL INFRASTRUCTURE</span>
            <h1>Healthcare<br /><em>is built.</em></h1>
            <p>
              Precision scheduling, real-time consultation slots, and a unified
              clinical workspace designed around better care.
            </p>
            <div className="hero-actions">
              <Link className="button button-cream button-large" to="/register">
                Get started <ArrowRight size={17} />
              </Link>
              <Link className="hero-text-link" to="/login">Staff &amp; patient portal</Link>
            </div>
          </div>
          <aside className="hero-telemetry" aria-label="Platform overview">
            <span className="eyebrow eyebrow-light">CARE SYSTEM // OVERVIEW</span>
            <div><span>Consultation block</span><strong>30 MIN</strong></div>
            <div><span>Clinical workspaces</span><strong>04 ROLES</strong></div>
            <div><span>API contract</span><strong>/api/v1</strong></div>
            <div className="telemetry-line"><span /></div>
            <p>One connected system. Every appointment accounted for.</p>
          </aside>
        </section>

        <section className="module-section" id="modules">
          <div className="section-intro">
            <span className="eyebrow">MODULAR CARE ARCHITECTURE</span>
            <h2>Connected care,<br />built in clear stages.</h2>
          </div>
          <div className="module-grid">
            {modules.map(({ number, title, description, status, icon: Icon }) => (
              <article className="module-card" key={number}>
                <div className="module-card-top">
                  <Icon size={22} />
                  <span className="mono">{number}</span>
                </div>
                <div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>
                <span className={`module-status ${status === 'ACTIVE' ? 'is-active' : ''}`}>
                  {status}
                </span>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <span>© 2026 MediCare Clinical Systems</span>
        <span className="mono">JWT // ROLE-GUARDED</span>
      </footer>
    </div>
  )
}
