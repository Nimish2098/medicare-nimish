import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Stethoscope } from 'lucide-react'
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
    </div>
  )
}

export function PharmacistDashboard() {
  return (
    <div className="page-stack">
      <section className="page-intro">
        <span className="eyebrow">PHARMACY WORKSPACE</span>
        <h2>Connected pharmacy care.</h2>
        <p>Pharmacy tools will be available when the matching API is ready.</p>
      </section>
      <ComingSoon
        title="Prescriptions, orders & inventory"
        description="The current API does not include pharmacy endpoints. This workspace will not display simulated stock or order data."
      />
    </div>
  )
}
