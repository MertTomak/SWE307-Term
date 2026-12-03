import { TIME_ZONE } from '../config'

// Every time on screen is shown in Europe/Istanbul, whatever the phone's own time zone is (NFR-10).

const dateTimeFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: TIME_ZONE,
  dateStyle: 'medium',
  timeStyle: 'short',
})

const timeFormat = new Intl.DateTimeFormat('en-GB', { timeZone: TIME_ZONE, timeStyle: 'short' })

/** "25 Nov 2026, 14:00" */
export function formatDateTime(iso: string): string {
  return dateTimeFormat.format(new Date(iso))
}

/** "14:00" */
export function formatTime(iso: string): string {
  return timeFormat.format(new Date(iso))
}

/** "Just now", "5 min ago", "3 h ago", "Yesterday", then the date: for notifications (design 5.7_ui-11). */
export function formatAgo(iso: string, now: number): string {
  const minutes = Math.floor((now - new Date(iso).getTime()) / 60000)
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes} min ago`
  if (minutes < 24 * 60) return `${Math.floor(minutes / 60)} h ago`
  if (campusToday(new Date(now - 24 * 60 * 60 * 1000)) === campusToday(new Date(iso))) return 'Yesterday'
  return formatDateTime(iso)
}

// ── Campus days and clock times ("YYYY-MM-DD", "HH:MM") ─────────────────────
// Forms work with a campus day and a clock time; the API wants an ISO time with an offset (5.8.4.1).

/**
 * Offset of Europe/Istanbul. Turkey has kept UTC+3 all year since 2016 (no summer time),
 * so a fixed offset is exact. The server also stores and compares in UTC.
 */
const CAMPUS_OFFSET = '+03:00'

// "en-CA" writes dates as YYYY-MM-DD; "h23" gives 00-23 hours.
const campusDayFormat = new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' })
const campusClockFormat = new Intl.DateTimeFormat('en-GB', { timeZone: TIME_ZONE, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })

/** Today on campus, "2026-11-29". */
export function campusToday(now: Date = new Date()): string {
  return campusDayFormat.format(now)
}

/** The campus clock time of a moment, "14:05". */
export function campusClock(moment: Date = new Date()): string {
  return campusClockFormat.format(moment)
}

/** A campus day and a clock time as the ISO time the API expects: "2026-11-29T14:00:00+03:00". */
export function campusDateTime(day: string, clock: string): string {
  return `${day}T${clock}:00${CAMPUS_OFFSET}`
}

/** "2026-11-29" plus 3 days = "2026-12-02". Calendar arithmetic in UTC, so the computer's own zone does not matter. */
export function addDays(day: string, days: number): string {
  const date = new Date(`${day}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

/** "14:00" plus 90 minutes = "15:30". Stops at "23:59", because a reservation cannot cross midnight in this form. */
export function addMinutesToClock(clock: string, minutes: number): string {
  const [hours, mins] = clock.split(':').map(Number)
  const total = Math.min(hours * 60 + mins + minutes, 23 * 60 + 59)
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}

/** Minutes between two clock times of the same day ("10:00", "13:30" = 210). */
export function minutesBetween(startClock: string, endClock: string): number {
  const toMinutes = (clock: string) => {
    const [hours, mins] = clock.split(':').map(Number)
    return hours * 60 + mins
  }
  return toMinutes(endClock) - toMinutes(startClock)
}

const dayLabelFormat = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short' })

/** "Sun 29 Nov" for "2026-11-29". */
export function formatDay(day: string): string {
  return dayLabelFormat.format(new Date(`${day}T00:00:00Z`))
}

const weekdayFormat = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: 'short' })

/** "2026-11-24" → { weekday: "Tue", date: "24" }, for the day buttons of the availability page. */
export function dayParts(day: string): { weekday: string; date: string } {
  return { weekday: weekdayFormat.format(new Date(`${day}T00:00:00Z`)), date: String(Number(day.slice(8, 10))) }
}

const shortDayFormat = new Intl.DateTimeFormat('en-GB', { timeZone: TIME_ZONE, day: 'numeric', month: 'short' })

/** "Today · 09:00 – 11:00", "Tomorrow · …" or "26 Nov · …", as on the reservation cards of the design. */
export function formatSlot(startIso: string, endIso: string, now: number): string {
  const today = campusToday(new Date(now))
  const day = campusToday(new Date(startIso))
  const label = day === today ? 'Today' : day === addDays(today, 1) ? 'Tomorrow' : shortDayFormat.format(new Date(startIso))
  return `${label} · ${formatTime(startIso)} – ${formatTime(endIso)}`
}
