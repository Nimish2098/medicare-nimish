import { useEffect, useState } from 'react'
import type { LabBookingResponse, LabBookingStatus } from '../types'
import { labApi } from '../services/healthcare'
import { getApiErrorMessage } from '../services/errors'

const VALID_STATUS_TRANSITIONS: Record<LabBookingStatus, LabBookingStatus[]> = {
  'BOOKED': ['SAMPLE_COLLECTED'],
  'SAMPLE_COLLECTED': ['REPORT_READY'],
  'REPORT_READY': [],
}

export function AdminLabBookingsPage() {
  const [bookings, setBookings] = useState<LabBookingResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updateError, setUpdateError] = useState('')
  const [updateSuccess, setUpdateSuccess] = useState('')
  const [updatingId, setUpdatingId] = useState<number | null>(null)

  useEffect(() => {
    const fetchBookings = async () => {
      setLoading(true)
      setError('')
      try {
        const response = await labApi.myBookings()
        setBookings(response.data)
      } catch (err) {
        setError(getApiErrorMessage(err, 'Failed to load lab bookings'))
      } finally {
        setLoading(false)
      }
    }
    fetchBookings()
  }, [])

  const handleStatusUpdate = async (bookingId: number, currentStatus: LabBookingStatus) => {
    const nextStatuses = VALID_STATUS_TRANSITIONS[currentStatus]
    if (nextStatuses.length === 0) {
      setUpdateError('No valid status transitions available for this booking')
      return
    }

    const nextStatus = nextStatuses[0]
    setUpdatingId(bookingId)
    setUpdateError('')
    setUpdateSuccess('')

    try {
      await labApi.updateStatus(bookingId, { status: nextStatus })
      setBookings((prev) =>
        prev.map((booking) =>
          booking.id === bookingId
            ? { ...booking, status: nextStatus }
            : booking,
        ),
      )
      setUpdateSuccess(`Status updated to ${nextStatus}`)
    } catch (err) {
      setUpdateError(getApiErrorMessage(err, 'Failed to update booking status'))
    } finally {
      setUpdatingId(null)
    }
  }

  return (
    <div className="page-container">
      <h1>Lab Bookings Management</h1>

      {error && <p className="inline-error form-wide" role="alert">{error}</p>}
      {updateError && <p className="inline-error form-wide" role="alert">{updateError}</p>}
      {updateSuccess && <p className="inline-success form-wide">{updateSuccess}</p>}

      <section className="list-section">
        {loading ? (
          <p>Loading bookings...</p>
        ) : bookings.length === 0 ? (
          <p className="empty-state">No lab bookings</p>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Test Name</th>
                <th>Booking Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
                <tr key={booking.id}>
                  <td>{booking.id}</td>
                  <td>{booking.labTestName}</td>
                  <td>{booking.bookingDate}</td>
                  <td>
                    <span className={`status-badge status-${booking.status.toLowerCase()}`}>
                      {booking.status}
                    </span>
                  </td>
                  <td>
                    <button
                      onClick={() => handleStatusUpdate(booking.id, booking.status)}
                      disabled={
                        updatingId === booking.id ||
                        VALID_STATUS_TRANSITIONS[booking.status].length === 0
                      }
                      className="btn-small"
                    >
                      {updatingId === booking.id ? 'Updating...' : 'Next Status'}
                    </button>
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
