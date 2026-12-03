import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { api } from '../../api/endpoints'
import type { AvailabilityResponse, ResourceDto } from '../../api/types'
import { CAMPUS_USER_ROLES } from '../../auth/roles'
import { useAuth } from '../../auth/useAuth'
import { ResourceSummary } from '../../components/ResourceSummary'
import { messageOf } from '../../lib/labels'
import { addDays, addMinutesToClock, campusDateTime, campusToday, dayParts, formatDay, formatTime } from '../../lib/time'

// UC-02 Resource and availability · E05 api.resources.get · E06 api.resources.availability · FR-09, FR-10
// Design: the availability part of 5.7_ui-02-search_Arzum.png (day buttons, then hour buttons).
// The back arrow is in the header (Layout); it returns to the search with its filters.
// The page shows which hours are taken; the server still checks every rule when the user reserves (E07).

/** Hours shown in the grid: 08:00 to 19:00 starts, the opening hours assumed in API-A8 (08:00-20:00). */
const FIRST_HOUR = 8
const LAST_HOUR = 19
const DAYS_SHOWN = 7

type SlotState = 'free' | 'booked' | 'past'

export default function ResourceDetailPage() {
  const { resourceId = '' } = useParams()
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const canReserve = user ? CAMPUS_USER_ROLES.includes(user.role) : false

  const today = campusToday()
  const day = params.get('date') ?? today

  const [resource, setResource] = useState<ResourceDto | null>(null)
  // The booked slots with the day they belong to; an answer for another day counts as "still loading".
  const [slots, setSlots] = useState<{ day: string; availability: AvailabilityResponse } | null>(null)
  const [error, setError] = useState<string | null>(null)
  // The moment the page was opened, for greying out hours that have already started.
  const [now] = useState(() => Date.now())

  // The resource once; the booked slots again for every day the user picks.
  useEffect(() => {
    let stale = false
    api.resources
      .get(resourceId)
      .then((answer) => !stale && setResource(answer))
      .catch((err) => !stale && setError(messageOf(err)))
    return () => {
      stale = true
    }
  }, [resourceId])

  useEffect(() => {
    let stale = false
    api.resources
      .availability(resourceId, day)
      .then((answer) => !stale && setSlots({ day, availability: answer }))
      .catch((err) => !stale && setError(messageOf(err)))
    return () => {
      stale = true
    }
  }, [resourceId, day])

  if (error) {
    return (
      <section className="page">
        <p className="form-error" role="alert">
          {error}
        </p>
        <Link to="/resources">Back to the search</Link>
      </section>
    )
  }
  if (!resource) return <p className="page-status">Loading…</p>

  const days = Array.from({ length: DAYS_SHOWN }, (_, i) => addDays(today, i))
  const availability = slots?.day === day ? slots.availability : null

  /** An hour is booked if any booked slot overlaps it, and past if it has already started. */
  function stateOf(clock: string): SlotState {
    const start = new Date(campusDateTime(day, clock)).getTime()
    const end = start + 60 * 60 * 1000
    if (start <= now) return 'past'
    const booked = availability?.bookedSlots.some(
      (slot) => new Date(slot.startTime).getTime() < end && new Date(slot.endTime).getTime() > start,
    )
    return booked ? 'booked' : 'free'
  }

  const hours = Array.from({ length: LAST_HOUR - FIRST_HOUR + 1 }, (_, i) => `${String(FIRST_HOUR + i).padStart(2, '0')}:00`)
  const bookable = canReserve && resource.isActive

  function reserve(clock: string) {
    const end = addMinutesToClock(clock, 60)
    navigate(`/reservations/new?resourceId=${resource!.id}&date=${day}&start=${clock}&end=${end}`)
  }

  return (
    <section className="page">
      <div className="card">
        <ResourceSummary resource={resource}>{resource.description && <p className="resource-facts">{resource.description}</p>}</ResourceSummary>
      </div>

      <h2 className="section-title">Availability · {resource.name}</h2>
      <p className="field-hint">{bookable ? 'Pick a day, then tap a free time slot.' : 'Pick a day to see the booked hours.'}</p>

      <div className="day-picker" role="group" aria-label="Day">
        {days.map((d) => (
          <button
            key={d}
            type="button"
            className={d === day ? 'day-button selected' : 'day-button'}
            aria-pressed={d === day}
            aria-label={formatDay(d)}
            onClick={() => setParams({ date: d }, { replace: true })}
          >
            <small>{d === today ? 'Today' : dayParts(d).weekday}</small>
            <strong>{dayParts(d).date}</strong>
          </button>
        ))}
      </div>

      {!availability ? (
        <p className="page-status">Loading…</p>
      ) : (
        <>
          <div className="slot-grid" aria-label={`Hours on ${formatDay(day)}`}>
            {hours.map((clock) => {
              const state = stateOf(clock)
              return (
                <button
                  key={clock}
                  type="button"
                  className={`slot slot-${state}`}
                  disabled={state !== 'free' || !bookable}
                  onClick={() => reserve(clock)}
                  aria-label={`${clock}, ${state}`}
                >
                  {clock}
                </button>
              )
            })}
          </div>
          <p className="slot-legend">
            <span>
              <span className="slot-key slot-free" /> Free
            </span>
            <span>
              <span className="slot-key slot-booked" /> Booked or past
            </span>
            {bookable && (
              <span>
                <span className="slot-key slot-teal" /> Tap to reserve
              </span>
            )}
          </p>

          {availability.bookedSlots.length > 0 && (
            <>
              <h3 className="section-title">Booked on {formatDay(day)}</h3>
              <ul className="booked-list">
                {availability.bookedSlots.map((slot) => (
                  <li key={slot.startTime}>
                    {formatTime(slot.startTime)}–{formatTime(slot.endTime)}
                    {slot.status === 'PENDING_APPROVAL' && <span className="field-hint"> (waiting for approval)</span>}
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      )}

      {bookable && (
        <Link className="button-link button-link-primary" to={`/reservations/new?resourceId=${resource.id}&date=${day}`}>
          Reserve with your own times
        </Link>
      )}
    </section>
  )
}
