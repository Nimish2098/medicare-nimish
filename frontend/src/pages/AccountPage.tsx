import { useState, type FormEvent } from 'react'
import { accountApi } from '../services/healthcare'
import { useAuth } from '../context/useAuth'
import { getApiErrorMessage } from '../services/errors'

export function AccountPage() {
  const { user, updateAccount } = useAuth()
  const [name, setName] = useState(user?.name ?? '')
  const [phone, setPhone] = useState(user?.phone ?? '')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [savingProfile, setSavingProfile] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setNotice('')
    setSavingProfile(true)
    try {
      await updateAccount({ name: name.trim(), phone })
      setNotice('Account details updated.')
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Account details could not be updated.'))
    } finally {
      setSavingProfile(false)
    }
  }

  async function savePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setNotice('')
    setSavingPassword(true)
    try {
      await accountApi.changePassword({ currentPassword, newPassword })
      setCurrentPassword('')
      setNewPassword('')
      setNotice('Password changed.')
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Password could not be changed.'))
    } finally {
      setSavingPassword(false)
    }
  }

  return (
    <div className="page-stack">
      <section className="page-intro">
        <span className="eyebrow">ACCOUNT SETTINGS</span>
        <h2>My account</h2>
        <p>Update your contact details and secure your sign-in.</p>
      </section>
      {error && <p className="inline-error" role="alert">{error}</p>}
      {notice && <p className="inline-success" role="status">{notice}</p>}
      <section className="content-panel account-panel">
        <div className="section-heading"><div><span className="eyebrow">PROFILE</span><h2>Contact details</h2></div></div>
        <form className="account-form" onSubmit={(event) => void saveProfile(event)}>
          <label className="form-field"><span>Full name</span><input maxLength={100} required value={name} onChange={(event) => setName(event.target.value)} /></label>
          <label className="form-field"><span>Email address</span><input type="email" value={user?.email ?? ''} readOnly /></label>
          <label className="form-field"><span>Phone number</span><input pattern="[6-9][0-9]{9}" required value={phone} onChange={(event) => setPhone(event.target.value)} /></label>
          <button className="button button-primary" type="submit" disabled={savingProfile}>{savingProfile ? 'Saving…' : 'Save details'}</button>
        </form>
      </section>
      <section className="content-panel account-panel">
        <div className="section-heading"><div><span className="eyebrow">SECURITY</span><h2>Change password</h2></div></div>
        <form className="account-form" onSubmit={(event) => void savePassword(event)}>
          <label className="form-field"><span>Current password</span><input autoComplete="current-password" minLength={1} required type="password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} /></label>
          <label className="form-field"><span>New password</span><input autoComplete="new-password" minLength={6} required type="password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} /></label>
          <button className="button button-secondary" type="submit" disabled={savingPassword}>{savingPassword ? 'Updating…' : 'Update password'}</button>
        </form>
      </section>
    </div>
  )
}
