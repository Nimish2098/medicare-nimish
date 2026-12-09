import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Pill, Stethoscope } from 'lucide-react'
import { adminApi } from '../services/healthcare'
import { ComingSoon } from '../components/ComingSoon'

export function AdminDashboard() {
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    adminApi.ping()
      .then(({ data }) => setMessage(data))
      .catch(() => setError('Admin service could not be reached.'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="page-stack">
      <section className="page-intro">
        <span className="eyebrow">CLINIC OPERATIONS</span>
        <h2>Administrator workspace</h2>
        <p>Service status from the live admin API.</p>
      </section>
      <section className="content-panel admin-health">
        <span className="eyebrow">ADMIN API STATUS</span>
        {loading ? <strong>Checking service…</strong> : error ? <strong className="text-danger">{error}</strong> : <strong>{message}</strong>}
      </section>
      <ComingSoon
        title="Operations dashboard"
        description="User administration, appointments overview, and clinic analytics are not exposed by the current API."
      />
      <section className="content-panel admin-doctor-callout">
        <Stethoscope size={21} />
        <div><h2>Doctor management</h2><p>Create doctor accounts and manage professional details and availability.</p></div>
        <Link className="button button-primary" to="/dashboard/admin/doctors">Manage doctors <ArrowRight size={15} /></Link>
      </section>
      <section className="content-panel admin-doctor-callout">
        <Pill size={21} />
        <div><h2>Medicine inventory</h2><p>Maintain active medicines, pricing, stock counts, and expiry alerts.</p></div>
        <Link className="button button-secondary" to="/dashboard/admin/medicines">Manage medicines <ArrowRight size={15} /></Link>
      </section>
    </div>
  )
}

export function PharmacistDashboard() {
  return (
    <div className="page-stack">
      <section className="page-intro">
        <span className="eyebrow">PHARMACY WORKSPACE</span>
        <h2>Connected pharmacy care.</h2>
        <p>Manage prescription dispensing, track sales, and maintain inventory.</p>
      </section>
      <section className="content-panel admin-doctor-callout">
        <Stethoscope size={21} />
        <div><h2>Dispense medicines</h2><p>Lookup prescriptions, verify items, and complete sales with payment collection.</p></div>
        <Link className="button button-primary" to="/dashboard/pharmacist/dispense">Dispense medicines <ArrowRight size={15} /></Link>
      </section>
      <section className="content-panel admin-doctor-callout">
        <Pill size={21} />
        <div><h2>Sales history</h2><p>View completed sales, filter by payment status, and print receipts.</p></div>
        <Link className="button button-secondary" to="/dashboard/pharmacist/sales">View sales <ArrowRight size={15} /></Link>
      </section>
    </div>
  )
}
