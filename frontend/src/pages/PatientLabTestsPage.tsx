import { useEffect, useState } from 'react'
import type { LabTest, LabBookingResponse } from '../types'
import { labApi } from '../services/healthcare'
import { getApiErrorMessage } from '../services/errors'

export function PatientLabTestsPage() {
  const [tests, setTests] = useState<LabTest[]>([])
  const [bookings, setBookings] = useState<LabBookingResponse[]>([])
  const [loadingTests, setLoadingTests] = useState(true)
  const [loadingBookings, setLoadingBookings] = useState(true)
  const [error, setError] = useState('')
  const [bookingError, setBookingError] = useState('')
  const [bookingSuccess, setBookingSuccess] = useState('')
  const [selectedTestId, setSelectedTestId] = useState<number | null>(null)
  const [bookingDate, setBookingDate] = useState('')
  const [bookingNotes, setBookingNotes] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    const fetchTests = async () => {
      setLoadingTests(true)
      setError('')
      try {
        const response = await labApi.tests()
        setTests(response.data)
      } catch (err) {
        setError(getApiErrorMessage(err, 'Failed to load lab tests'))
      } finally {
        setLoadingTests(false)
      }
    }
    fetchTests()
  }, [])

  useEffect(() => {
    const fetchBookings = async () => {
      setLoadingBookings(true)
      try {
        const response = await labApi.myBookings()
        setBookings(response.data)
      } catch (err) {
        console.error('Failed to load bookings:', err)
      } finally {
        setLoadingBookings(false)
      }
    }
    fetchBookings()
  }, [])

  const handleBookTest = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedTestId || !bookingDate) {
      setBookingError('Please select a test and booking date')
      return
    }

    setIsSubmitting(true)
    setBookingError('')
    setBookingSuccess('')

    try {
      const response = await labApi.book({
        labTestId: selectedTestId,
        bookingDate,
        notes: bookingNotes || undefined,
      })
      const booking = response.data
      const bookingResponse: LabBookingResponse = {
        id: booking.id,
        labTestId: booking.labTestId,
        labTestName: booking.labTestName,
        bookingDate: booking.bookingDate,
        status: booking.status,
        reportReady: !booking.reportUrl,
      }
      setBookings([...bookings, bookingResponse])
      setSelectedTestId(null)
      setBookingDate('')
      setBookingNotes('')
      setBookingSuccess('Lab test booked successfully!')
    } catch (err) {
      setBookingError(getApiErrorMessage(err, 'Failed to book lab test'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="page-container">
      <h1>Lab Tests</h1>

      {error && <p className="inline-error form-wide" role="alert">{error}</p>}

      <section className="form-section">
        <h2>Book a Lab Test</h2>
        {bookingError && <p className="inline-error form-wide" role="alert">{bookingError}</p>}
        {bookingSuccess && <p className="inline-success form-wide">{bookingSuccess}</p>}

        <form onSubmit={handleBookTest} className="form">
          <fieldset>
            <legend>Booking Details</legend>

            <div className="form-group">
              <label htmlFor="test-select">Select Lab Test</label>
              <select
                id="test-select"
                value={selectedTestId ?? ''}
                onChange={(e) => setSelectedTestId(e.target.value ? Number(e.target.value) : null)}
                disabled={loadingTests}
              >
                <option value="">-- Choose a test --</option>
                {tests.map((test) => (
                  <option key={test.id} value={test.id}>
                    {test.name} (₹{test.price}) - {test.turnaroundHours}h
                  </option>
                ))}
              </select>
            </div>

            {selectedTestId && tests.find((t) => t.id === selectedTestId) && (
              <div className="test-details">
                <p>{tests.find((t) => t.id === selectedTestId)!.description}</p>
              </div>
            )}

            <div className="form-group">
              <label htmlFor="booking-date">Preferred Booking Date</label>
              <input
                id="booking-date"
                type="date"
                value={bookingDate}
                onChange={(e) => setBookingDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
              />
            </div>

            <div className="form-group">
              <label htmlFor="booking-notes">Notes (Optional)</label>
              <textarea
                id="booking-notes"
                value={bookingNotes}
                onChange={(e) => setBookingNotes(e.target.value)}
                placeholder="e.g., Fasting as advised"
                rows={3}
              />
            </div>

            <button type="submit" disabled={isSubmitting || loadingTests}>
              {isSubmitting ? 'Booking...' : 'Book Test'}
            </button>
          </fieldset>
        </form>
      </section>

      <section className="list-section">
        <h2>Your Bookings</h2>
        {loadingBookings ? (
          <p>Loading bookings...</p>
        ) : bookings.length === 0 ? (
          <p className="empty-state">No bookings yet</p>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Test Name</th>
                <th>Booking Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
                <tr key={booking.id}>
                  <td>{booking.labTestName}</td>
                  <td>{booking.bookingDate}</td>
                  <td>
                    <span className={`status-badge status-${booking.status.toLowerCase()}`}>
                      {booking.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  )
}
