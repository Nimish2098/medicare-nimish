import { weekdays, type DoctorDetailsFormValues } from '../utils/doctorDetails'

export function DoctorDetailsForm({
  values,
  onChange,
}: {
  values: DoctorDetailsFormValues
  onChange: (values: DoctorDetailsFormValues) => void
}) {
  function update<K extends keyof DoctorDetailsFormValues>(field: K, value: DoctorDetailsFormValues[K]) {
    onChange({ ...values, [field]: value })
  }

  return (
    <div className="doctor-details-fields">
      <label className="form-field">
        <span>Specialization</span>
        <input maxLength={100} required value={values.specialization} onChange={(event) => update('specialization', event.target.value)} />
      </label>
      <label className="form-field">
        <span>Qualifications</span>
        <input maxLength={200} required value={values.qualifications} onChange={(event) => update('qualifications', event.target.value)} />
      </label>
      <label className="form-field">
        <span>Years of experience</span>
        <input type="number" min="0" step="1" required value={values.experience} onChange={(event) => update('experience', event.target.value)} />
      </label>
      <label className="form-field">
        <span>Consultation fee (₹)</span>
        <input type="number" min="0" step="0.01" required value={values.fee} onChange={(event) => update('fee', event.target.value)} />
      </label>
      <label className="form-field doctor-bio-field">
        <span>Bio</span>
        <textarea maxLength={2000} rows={3} value={values.bio} onChange={(event) => update('bio', event.target.value)} />
      </label>
      <div className="doctor-timings-field">
        <span className="field-caption">Weekly timings <small>Use 24-hour HH:MM-HH:MM ranges separated by commas.</small></span>
        <div className="doctor-timings-grid">
          {weekdays.map((day) => (
            <label className="form-field" key={day}>
              <span>{day.charAt(0) + day.slice(1).toLowerCase()}</span>
              <input
                aria-label={`${day.charAt(0) + day.slice(1).toLowerCase()} timings`}
                placeholder="09:00-12:00, 14:00-17:00"
                value={values.timings[day]}
                onChange={(event) => update('timings', { ...values.timings, [day]: event.target.value })}
              />
            </label>
          ))}
        </div>
      </div>
    </div>
  )
}
