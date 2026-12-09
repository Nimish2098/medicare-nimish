import { useEffect, useState } from 'react'
import type { LabTest, DoctorLabOrderResponse } from '../types'
import { labApi } from '../services/healthcare'
import { getApiErrorMessage } from '../services/errors'

interface DoctorLabOrderingProps {
  appointmentId: number
  onOrderSuccess?: (response: DoctorLabOrderResponse) => void
}

export function DoctorLabOrdering({ appointmentId, onOrderSuccess }: DoctorLabOrderingProps) {
  const [tests, setTests] = useState<LabTest[]>([])
  const [selectedTestIds, setSelectedTestIds] = useState<number[]>([])
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    const fetchTests = async () => {
      setLoading(true)
      setError('')
      try {
        const response = await labApi.tests()
        const testsArray = Array.isArray(response.data) ? response.data : (response.data?.content || [])
        setTests(testsArray)
      } catch (err) {
        setError(getApiErrorMessage(err, 'Failed to load lab tests'))
      } finally {
        setLoading(false)
      }
    }
    fetchTests()
  }, [])

  const handleTestSelection = (testId: number) => {
    setSelectedTestIds((prev) =>
      prev.includes(testId)
        ? prev.filter((id) => id !== testId)
        : [...prev, testId],
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (selectedTestIds.length === 0) {
      setError('Please select at least one lab test')
      return
    }

    setIsSubmitting(true)
    setError('')
    setSuccess('')

    try {
      const response = await labApi.orderFromAppointment(appointmentId, {
        labTestIds: selectedTestIds,
        notes: notes || undefined,
      })
      setSelectedTestIds([])
      setNotes('')
      setSuccess('Lab tests ordered successfully!')
      onOrderSuccess?.(response.data)
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to order lab tests'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <fieldset className="lab-ordering-section">
      <legend>Order Lab Tests</legend>

      {error && <p className="inline-error" role="alert">{error}</p>}
      {success && <p className="inline-success">{success}</p>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Available Tests</label>
          {loading ? (
            <p>Loading tests...</p>
          ) : !Array.isArray(tests) || tests.length === 0 ? (
            <p>No tests available</p>
          ) : (
            <div className="checkbox-group">
              {tests.map((test) => (
                <div key={test.id} className="checkbox-item">
                  <input
                    type="checkbox"
                    id={`test-${test.id}`}
                    checked={selectedTestIds.includes(test.id)}
                    onChange={() => handleTestSelection(test.id)}
                    disabled={isSubmitting}
                  />
                  <label htmlFor={`test-${test.id}`}>
                    <strong>{test.name}</strong>
                    {' — '}₹{test.price} ({test.turnaroundHours}h)
                    {test.description && <span className="text-muted"> — {test.description}</span>}
                  </label>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="lab-notes">Notes (Optional)</label>
          <textarea
            id="lab-notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g., Investigations advised during consultation"
            rows={3}
            disabled={isSubmitting}
          />
        </div>

        <button type="submit" disabled={isSubmitting || loading || tests.length === 0}>
          {isSubmitting ? 'Ordering...' : `Order Selected Tests (${selectedTestIds.length})`}
        </button>
      </form>
    </fieldset>
  )
}
