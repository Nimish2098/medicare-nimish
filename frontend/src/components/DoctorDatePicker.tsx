import { useEffect, useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { localDateOffset, weekdayForDate } from '../utils/appointmentScheduling'

const mondayFirstHeaders = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function dateValue(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

export function DoctorDatePicker({
  value,
  timings,
  onChange,
}: {
  value: string
  timings: Record<string, string[]>
  onChange: (date: string) => void
}) {
  const [month, setMonth] = useState(() => {
    const initial = value ? new Date(`${value}T12:00:00`) : new Date()
    return new Date(initial.getFullYear(), initial.getMonth(), 1)
  })

  useEffect(() => {
    if (!value) return
    const selected = new Date(`${value}T12:00:00`)
    setMonth((current) =>
      current.getFullYear() === selected.getFullYear() && current.getMonth() === selected.getMonth()
        ? current
        : new Date(selected.getFullYear(), selected.getMonth(), 1),
    )
  }, [value])

  const days = useMemo(() => {
    const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
    const firstWeekday = (new Date(month.getFullYear(), month.getMonth(), 1).getDay() + 6) % 7
    return Array.from({ length: count }, (_, index) => ({
      day: index + 1,
      offset: firstWeekday + index,
    }))
  }, [month])

  return (
    <div className="booking-calendar">
      <div className="calendar-heading">
        <strong>{month.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</strong>
        <div>
          <button type="button" aria-label="Previous month" onClick={() => setMonth((current) => new Date(current.getFullYear(), current.getMonth() - 1, 1))}><ChevronLeft size={16} /></button>
          <button type="button" aria-label="Next month" onClick={() => setMonth((current) => new Date(current.getFullYear(), current.getMonth() + 1, 1))}><ChevronRight size={16} /></button>
        </div>
      </div>
      <div className="calendar-grid" role="grid" aria-label="Choose appointment date">
        {mondayFirstHeaders.map((day) => <span className="calendar-weekday" key={day}>{day}</span>)}
        {days.map(({ day, offset }) => {
          const date = dateValue(month.getFullYear(), month.getMonth(), day)
          const isOffDay = !(timings[weekdayForDate(date)] ?? []).length
          const disabled = isOffDay || date < localDateOffset(0)
          return (
            <button
              type="button"
              role="gridcell"
              key={date}
              className={`calendar-day${value === date ? ' selected' : ''}${isOffDay ? ' off-day' : ''}`}
              disabled={disabled}
              aria-pressed={value === date}
              aria-label={`${date}${isOffDay ? ', unavailable' : ''}`}
              style={{ gridColumn: offset % 7 + 1, gridRow: Math.floor(offset / 7) + 2 }}
              onClick={() => onChange(date)}
            >
              {day}
            </button>
          )
        })}
      </div>
      <p className="calendar-caption">Past dates and weekly days off are unavailable.</p>
    </div>
  )
}
