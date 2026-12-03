import { useEffect, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router'
import { api } from '../../api/endpoints'
import { ApiError } from '../../api/client'
import type { ReservationDto, ResourceDto } from '../../api/types'
import { Icon } from '../../components/Icon'
import { ResourceSummary } from '../../components/ResourceSummary'
import { StatusBadge } from '../../components/StatusBadge'
import { messageOf } from '../../lib/labels'
import { addMinutesToClock, campusClock, campusDateTime, campusToday, formatDateTime, formatTime, minutesBetween } from '../../lib/time'

// UC-03 Make reservation · E07 api.reservations.create · FR-11 to FR-20, R1 to R5
// Design: 5.7_ui-03-reserve_Arzum.png · Flow: 5.7 sequence diagram 1.
// Opened from a resource: /reservations/new?resourceId=…&date=YYYY-MM-DD&start=HH:MM&end=HH:MM
// The page checks only the form itself (empty fields, end after start, at most 3 hours).
// Every rule (R1 duration, R4 penalty, R2 active limit, R3 overlap) is decided by the server,
// which answers with one error code and a ready sentence (5.8.4.3, 5.8.4.7).

/** R1: at most 180 minutes (MAX_DURATION_MINUTES in backend/src/domain/time.ts). Shown early; the server checks it again. */
const MAX_MINUTES = 180
const PURPOSE_MAX = 200

/** An error under the form: the sentence, and the error code that decides which link helps (5.8.4.7). */
interface FormProblem {
  text: string
  code?: string
}

/**
 * The server's sentence, made complete where the API sends more than the sentence:
 * R4 sends the penalty end in `details.penaltyEndsAt` (FR-43, test TC-17, defect D-01 in 5.12).
 */
function problemOf(err: unknown): FormProblem {
  if (!(err instanceof ApiError)) return { text: messageOf(err) }
  const endsAt = err.details?.penaltyEndsAt
  if (err.code === 'RULE_R4_ACTIVE_PENALTY' && typeof endsAt === 'string') {
    return { text: `${err.message} You can book again on ${formatDateTime(endsAt)}.`, code: err.code }
  }
  return { text: err.message, code: err.code }
}

/** The next full hour on the campus clock, "15:00" at 14:20. */
function nextFullHour(): string {
  const hour = Number(campusClock().slice(0, 2)) + 1
  return hour > 23 ? '23:00' : `${String(hour).padStart(2, '0')}:00`
}

export default function NewReservationPage() {
  const [params] = useSearchParams()
  const resourceId = params.get('resourceId') ?? ''
  const today = campusToday()

  const [resource, setResource] = useState<ResourceDto | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)

  const firstStart = params.get('start') ?? (params.get('date') && params.get('date') !== today ? '09:00' : nextFullHour())
  const [day, setDay] = useState(params.get('date') ?? today)
  const [start, setStart] = useState(firstStart)
  const [end, setEnd] = useState(params.get('end') ?? addMinutesToClock(firstStart, 60))
  const [purpose, setPurpose] = useState('')

  const [sending, setSending] = useState(false)
  const [error, setError] = useState<FormProblem | null>(null)
  const [created, setCreated] = useState<ReservationDto | null>(null)

  useEffect(() => {
    if (!resourceId) return
    let stale = false
    api.resources
      .get(resourceId)
      .then((answer) => !stale && setResource(answer))
      .catch((err) => !stale && setLoadError(messageOf(err)))
    return () => {
      stale = true
    }
  }, [resourceId])

  if (!resourceId) {
    return (
      <section className="page">
        <p>
          First choose a resource. <Link to="/resources">Find resources</Link>
        </p>
      </section>
    )
  }
  if (loadError) {
    return (
      <section className="page">
        <p className="form-error" role="alert">
          {loadError}
        </p>
        <Link to="/resources">Back to the search</Link>
      </section>
    )
  }
  if (!resource) return <p className="page-status">Loading…</p>

  if (created) {
    const waiting = created.status === 'PENDING_APPROVAL'
    return (
      <section className="page">
        <div className="checkin-success" role="status">
          <p className="checkin-success-title">{waiting ? 'Request sent' : 'Reservation confirmed'}</p>
          <p>
            {created.resource.name} · {formatDateTime(created.startTime)}–{formatTime(created.endTime)}
          </p>
          <p>
            <StatusBadge status={created.status} />
          </p>
          <p className="field-hint">
            {waiting
              ? 'Equipment needs the Resource Admin’s approval. You will get a notification when it is decided.'
              : 'Check in at the door between 10 minutes before and 15 minutes after the start.'}
          </p>
        </div>
        <div className="card-actions">
          <Link className="button-link button-link-primary" to="/my-reservations">
            My reservations
          </Link>
          <Link className="button-link" to="/resources">
            Reserve something else
          </Link>
        </div>
      </section>
    )
  }

  // Problems the form can see by itself, before any request.
  const duration = minutesBetween(start, end)
  const timeProblem = !day || !start || !end
    ? 'Choose a date, a start time and an end time.'
    : duration <= 0
      ? 'The end time must be after the start time.'
      : duration > MAX_MINUTES
        ? 'A reservation can last at most 3 hours.'
        : null

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sending) return
    if (timeProblem) {
      setError({ text: timeProblem })
      return
    }
    setSending(true)
    setError(null)
    try {
      setCreated(
        await api.reservations.create({
          resourceId,
          startTime: campusDateTime(day, start),
          endTime: campusDateTime(day, end),
          purpose: purpose.trim() || undefined,
        }),
      )
    } catch (err) {
      // RULE_R1_MAX_DURATION, RULE_R4_ACTIVE_PENALTY, RULE_R2_ACTIVE_LIMIT, RULE_R3_OVERLAP, START_IN_PAST, ...
      // all come with a sentence. The form keeps its values, so the user can change the time and try again.
      setError(problemOf(err))
    } finally {
      setSending(false)
    }
  }

  return (
    <section className="page">
      <div className="card">
        <ResourceSummary resource={resource} />
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="res-date">Date</label>
          <div className="input-with-icon">
            <Icon name="calendar" size={18} />
            <input id="res-date" type="date" min={today} value={day} onChange={(e) => setDay(e.target.value)} disabled={sending} />
          </div>
        </div>
        <div className="time-row">
          <div className="field">
            <label htmlFor="res-start">Start time</label>
            <div className="input-with-icon">
              <Icon name="clock" size={18} />
              <input
                id="res-start"
                type="time"
                step={900}
                value={start}
                onChange={(e) => {
                  setStart(e.target.value)
                  // Keep the length when the start moves: a 1-hour booking stays 1 hour.
                  if (e.target.value && duration > 0) setEnd(addMinutesToClock(e.target.value, duration))
                }}
                disabled={sending}
              />
            </div>
          </div>
          <div className="field">
            <label htmlFor="res-end">End time</label>
            <div className="input-with-icon">
              <Icon name="clock" size={18} />
              <input
                id="res-end"
                type="time"
                step={900}
                value={end}
                onChange={(e) => setEnd(e.target.value)}
                aria-invalid={timeProblem && start && end ? true : undefined}
                aria-describedby="res-time-message"
                disabled={sending}
              />
            </div>
          </div>
        </div>
        <p id="res-time-message" className={timeProblem && start && end ? 'field-error' : 'field-hint'}>
          {timeProblem && start && end ? timeProblem : 'Times are campus time (Istanbul). At most 3 hours.'}
        </p>

        <div className="field">
          <label htmlFor="res-purpose">Purpose (optional)</label>
          <textarea
            id="res-purpose"
            rows={3}
            maxLength={PURPOSE_MAX}
            placeholder="e.g. Group study for the SWE307 project"
            value={purpose}
            onChange={(e) => setPurpose(e.target.value)}
            disabled={sending}
          />
        </div>

        <div className="info-box">
          <Icon name="info" />
          <div>
            <p className="info-box-title">How booking works</p>
            <p>
              Rooms and labs are confirmed instantly (CONFIRMED). Equipment needs admin approval and stays PENDING_APPROVAL
              until it is approved.
            </p>
          </div>
        </div>

        {error && (
          <p className="form-error" role="alert">
            {error.text}
            {/* A link only where it helps: the booked hours for an overlap (R3), the own bookings for the limit (R2). */}
            {error.code === 'RULE_R3_OVERLAP' && (
              <>
                {' '}
                <Link to={`/resources/${resource.id}?date=${day}`}>See the booked hours</Link>
              </>
            )}
            {error.code === 'RULE_R2_ACTIVE_LIMIT' && (
              <>
                {' '}
                <Link to="/my-reservations">See my reservations</Link>
              </>
            )}
          </p>
        )}

        <button type="submit" className="button-primary button-block reserve-button" disabled={sending || !resource.isActive}>
          {sending ? 'Reserving…' : 'Reserve'}
        </button>
      </form>
    </section>
  )
}
