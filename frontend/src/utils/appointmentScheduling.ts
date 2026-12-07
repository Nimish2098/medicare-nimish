import type { AppointmentSlot } from '../types'

const sundayFirstWeekdays = [
  'SUNDAY',
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
]

export function localDateOffset(offset: number) {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
  return local.toISOString().slice(0, 10)
}

export function weekdayForDate(date: string) {
  return sundayFirstWeekdays[new Date(`${date}T12:00:00`).getDay()]
}

export function nextAvailableDate(timings: Record<string, string[]>, startOffset = 0) {
  for (let offset = startOffset; offset < startOffset + 14; offset += 1) {
    const date = localDateOffset(offset)
    if ((timings[weekdayForDate(date)] ?? []).length > 0) return date
  }
  return ''
}

export function isFutureDateTime(date: string, time: string) {
  const today = localDateOffset(0)
  if (date > today) return true
  if (date < today) return false
  const now = new Date()
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:00`
  return time > currentTime
}

export function availableFutureSlots(slots: AppointmentSlot[], date: string) {
  return slots.filter((slot) =>
    slot.status.toUpperCase() === 'AVAILABLE' && isFutureDateTime(date, slot.startTime),
  )
}
