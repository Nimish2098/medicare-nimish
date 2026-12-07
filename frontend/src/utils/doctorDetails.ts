import type { DoctorDetailsRequest } from '../types'

export const weekdays = [
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
  'SUNDAY',
] as const

export type Weekday = (typeof weekdays)[number]

export interface DoctorDetailsFormValues {
  specialization: string
  qualifications: string
  experience: string
  fee: string
  bio: string
  timings: Record<Weekday, string>
}

export function emptyDoctorDetailsForm(): DoctorDetailsFormValues {
  return {
    specialization: '',
    qualifications: '',
    experience: '',
    fee: '',
    bio: '',
    timings: {
      MONDAY: '',
      TUESDAY: '',
      WEDNESDAY: '',
      THURSDAY: '',
      FRIDAY: '',
      SATURDAY: '',
      SUNDAY: '',
    },
  }
}

export function doctorDetailsFormFrom(profile: {
  specialization: string
  qualifications: string
  experience: number
  fee: number
  bio?: string
  timings?: Record<string, string[]>
}): DoctorDetailsFormValues {
  const form = emptyDoctorDetailsForm()
  for (const day of weekdays) {
    form.timings[day] = profile.timings?.[day]?.join(', ') ?? ''
  }
  return {
    ...form,
    specialization: profile.specialization,
    qualifications: profile.qualifications,
    experience: String(profile.experience),
    fee: String(profile.fee),
    bio: profile.bio ?? '',
  }
}

export function validateDoctorDetails(values: DoctorDetailsFormValues): string {
  if (!values.specialization.trim() || !values.qualifications.trim()) {
    return 'Specialization and qualifications are required.'
  }
  if (!Number.isInteger(Number(values.experience)) || Number(values.experience) < 0) {
    return 'Experience must be a non-negative whole number.'
  }
  if (!Number.isFinite(Number(values.fee)) || Number(values.fee) < 0) {
    return 'Consultation fee must be a non-negative number.'
  }

  const timeRangePattern = /^([01]\d|2[0-3]):[0-5]\d-([01]\d|2[0-3]):[0-5]\d$/
  for (const day of weekdays) {
    const ranges = values.timings[day].split(',').map((range) => range.trim()).filter(Boolean)
    for (const range of ranges) {
      if (!timeRangePattern.test(range)) {
        return `Use HH:MM-HH:MM time ranges for ${day.toLowerCase()}.`
      }
      const [startHour, startMinute] = range.slice(0, 5).split(':').map(Number)
      const [endHour, endMinute] = range.slice(6).split(':').map(Number)
      if (endHour * 60 + endMinute <= startHour * 60 + startMinute) {
        return `Each ${day.toLowerCase()} time range must end after it starts.`
      }
    }
  }
  return ''
}

export function doctorDetailsRequestFrom(values: DoctorDetailsFormValues): DoctorDetailsRequest {
  return {
    specialization: values.specialization.trim(),
    qualifications: values.qualifications.trim(),
    experience: Number(values.experience),
    fee: Number(values.fee),
    bio: values.bio.trim(),
    timings: Object.fromEntries(
      weekdays.map((day) => [
        day,
        values.timings[day].split(',').map((range) => range.trim()).filter(Boolean),
      ]),
    ),
  }
}
