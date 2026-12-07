import { useState, type FormEvent } from 'react'
import { Activity, Eye, EyeOff, LockKeyhole, Mail, Phone, UserRound } from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { roleHomePath } from '../utils/navigation'
import { getApiErrorMessage } from '../services/errors'

interface AuthPageProps {
  mode: 'login' | 'register'
}

export function AuthPage({ mode }: AuthPageProps) {
  const { user, isLoading, login, register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (isLoading) return <div className="page-loading">Restoring your secure session…</div>
  if (user) return <Navigate to={roleHomePath(user.role)} replace />

  const isLogin = mode === 'login'

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSuccess('')
    setSubmitting(true)
    try {
      if (isLogin) {
        const signedInUser = await login(email.trim(), password)
        const from = (location.state as { from?: string } | null)?.from
        const target = from && from.startsWith('/dashboard')
          ? from
          : roleHomePath(signedInUser.role)
        navigate(target, { replace: true })
      } else {
        await register({ name: name.trim(), email: email.trim(), password, phone })
        setSuccess('Your account has been created. Sign in to open your workspace.')
      }
    } catch (requestError) {
      setError(getApiErrorMessage(
        requestError,
        isLogin ? 'Sign in failed. Check your email and password.' : 'Registration could not be completed.',
      ))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="auth-layout">
      <aside className="auth-story blueprint-grid">
        <Link to="/" className="brand-lockup">
          <span className="brand-mark brand-mark-cream"><Activity size={19} /></span>
          <span>MediCare</span>
        </Link>
        <div className="auth-story-copy">
          <span className="eyebrow eyebrow-light">UNIFIED CLINICAL ACCESS</span>
          <h1>Clinical<br /><em>precision.</em></h1>
          <p>
            One secure entry point for patients booking consultations and
            clinicians coordinating daily care.
          </p>
        </div>
        <div className="auth-story-footer">
          <span className="mono">PATIENT · DOCTOR · ADMIN · PHARMACIST</span>
          <span className="mono">AUTH // V1</span>
        </div>
      </aside>

      <section className="auth-main">
        <div className="auth-card">
          <div className="auth-card-heading">
            <span className="eyebrow">{isLogin ? 'WELCOME BACK' : 'NEW PATIENT'}</span>
            <h2>{isLogin ? 'Sign in to MediCare' : 'Create your account'}</h2>
            <p>
              {isLogin
                ? 'Enter your credentials to continue to your role workspace.'
                : 'Register with your contact details to get started.'}
            </p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            {!isLogin && (
              <>
                <label className="form-field">
                  <span>Full name</span>
                  <span className="input-wrap">
                    <UserRound size={17} />
                    <input
                      autoComplete="name"
                      maxLength={100}
                      required
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="Your name"
                    />
                  </span>
                </label>
                <label className="form-field">
                  <span>Phone number</span>
                  <span className="input-wrap">
                    <Phone size={17} />
                    <input
                      autoComplete="tel"
                      inputMode="tel"
                      pattern="[6-9][0-9]{9}"
                      required
                      value={phone}
                      onChange={(event) => setPhone(event.target.value)}
                      placeholder="10-digit mobile number"
                    />
                  </span>
                </label>
              </>
            )}

            <label className="form-field">
              <span>Email address</span>
              <span className="input-wrap">
                <Mail size={17} />
                <input
                  autoComplete="email"
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@medicare.org"
                />
              </span>
            </label>

            <label className="form-field">
              <span>Password</span>
              <span className="input-wrap">
                <LockKeyhole size={17} />
                <input
                  autoComplete={isLogin ? 'current-password' : 'new-password'}
                  minLength={6}
                  required
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder={isLogin ? 'Enter your password' : 'At least 6 characters'}
                />
                <button
                  className="password-toggle"
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((visible) => !visible)}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </span>
            </label>

            {error && <p className="form-feedback is-error" role="alert">{error}</p>}
            {success && <p className="form-feedback is-success" role="status">{success}</p>}
            <button className="button button-primary auth-submit" disabled={submitting} type="submit">
              {submitting
                ? 'Please wait…'
                : isLogin ? 'Sign in to MediCare' : 'Create patient account'}
            </button>
          </form>

          <div className="auth-switch">
            <span>{isLogin ? 'New patient at MediCare?' : 'Already have an account?'}</span>
            <Link to={isLogin ? '/register' : '/login'}>
              {isLogin ? 'Create patient account' : 'Sign in'}
            </Link>
          </div>
          {success && (
            <button
              className="button button-secondary auth-followup"
              type="button"
              onClick={() => navigate('/login', { replace: true })}
            >
              Continue to sign in
            </button>
          )}
          <p className="auth-contract mono">
            {isLogin ? 'POST /api/v1/auth/login' : 'POST /api/v1/auth/register'}
          </p>
        </div>
        <Link to="/" className="auth-back-link">← Back to MediCare overview</Link>
      </section>
    </main>
  )
}
