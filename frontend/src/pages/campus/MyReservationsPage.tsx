import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { api } from '../../api/endpoints'
import type { MeResponse, Page, ReservationDto, ReservationStatus } from '../../api/types'
import { Icon } from '../../components/Icon'
import { StatusBadge } from '../../components/StatusBadge'
import { messageOf, STATUS_LABELS } from '../../lib/labels'
import { formatDateTime, formatSlot, formatTime } from '../../lib/time'

// UC-10 My reservations · UC-04 Cancel · E08 api.reservations.mine · E10 api.reservations.cancel · E03 api.auth.me
// FR-23 to FR-27, FR-43 · design: 5.7_ui-04-my-reservations_Arzum.png · tests: TC-24, TC-27, TC-29
// The tab and the status filter live in the address (?tab=past&status=REJECTED&page=2), like the search page.
// The server sorts by start time, latest first (ReservationRepository.findByUser).

const PAGE_SIZE = 10

/** Upcoming = the states that still hold the slot (they count as "active" for R2); Past = the end states. */
const TABS = {
  upcoming: { label: 'Upcoming', statuses: ['PENDING_APPROVAL', 'CONFIRMED', 'CHECKED_IN'] },
  past: { label: 'Past', statuses: ['COMPLETED', 'CANCELLED', 'NO_SHOW', 'REJECTED'] },
  all: { label: 'All', statuses: [] },
} satisfies Record<string, { label: string; statuses: ReservationStatus[] }>
type Tab = keyof typeof TABS
const ALL_STATUSES = Object.keys(STATUS_LABELS) as ReservationStatus[]

export default function MyReservationsPage() {
  const [params, setParams] = useSearchParams()
  const tab: Tab = params.get('tab') === 'past' ? 'past' : params.get('tab') === 'all' ? 'all' : 'upcoming'
  const tabStatuses: ReservationStatus[] = TABS[tab].statuses.length ? TABS[tab].statuses : ALL_STATUSES
  const statusParam = params.get('status') as ReservationStatus | null
  const status = statusParam && tabStatuses.includes(statusParam) ? statusParam : null
  const page = Math.max(1, Number(params.get('page')) || 1)

  // Same pattern as the search page: the answer remembers which list it belongs to.
  const key = `${tab}|${status}|${page}`
  const [answer, setAnswer] = useState<{ key: string; result?: Page<ReservationDto>; error?: string } | null>(null)
  const [me, setMe] = useState<MeResponse | null>(null)
  // Bumped after a cancel, so the counter at the top (E03) is read again.
  const [meVersion, setMeVersion] = useState(0)
  // The moment the page was opened: a reservation can be cancelled only before its start (R6).
  const [now] = useState(() => Date.now())

  useEffect(() => {
    let stale = false
    const statuses = status ? [status] : TABS[tab].statuses.length ? TABS[tab].statuses : undefined
    api.reservations
      .mine({ status: statuses, page, pageSize: PAGE_SIZE })
      .then((result) => !stale && setAnswer({ key, result }))
      .catch((err) => !stale && setAnswer({ key, error: messageOf(err) }))
    return () => {
      stale = true
    }
  }, [key, tab, status, page])

  useEffect(() => {
    let stale = false
    api.auth
      .me()
      .then((answer) => !stale && setMe(answer))
      .catch(() => {}) // The list still works without the counter.
    return () => {
      stale = true
    }
  }, [meVersion])

  const current = answer?.key === key ? answer : null
  const result = current?.result ?? null
  const error = current?.error ?? null
  const pages = result ? Math.max(1, Math.ceil(result.total / result.pageSize)) : 1

  function update(changes: Record<string, string>) {
    const next = new URLSearchParams(params)
    for (const [name, value] of Object.entries(changes)) {
      if (value) next.set(name, value)
      else next.delete(name)
    }
    setParams(next)
  }

  /** E10 answered with the cancelled reservation: show it in place, and read the counter again. */
  function replace(updated: ReservationDto) {
    setAnswer((old) =>
      old?.result ? { ...old, result: { ...old.result, data: old.result.data.map((r) => (r.id === updated.id ? updated : r)) } } : old,
    )
    setMeVersion((v) => v + 1)
  }

  return (
    <section className="page">
      {me?.activePenalty && (
        <div className="alert-banner" role="alert">
          <Icon name="alert" />
          <span>
            {me.activePenalty.reason}: booking blocked until {formatDateTime(me.activePenalty.endsAt)} (R9)
          </span>
        </div>
      )}

      <div className="tabs" role="tablist" aria-label="Which reservations">
        {(Object.keys(TABS) as Tab[]).map((name) => (
          <button
            key={name}
            type="button"
            role="tab"
            aria-selected={name === tab}
            className={name === tab ? 'tab selected' : 'tab'}
            onClick={() => update({ tab: name === 'upcoming' ? '' : name, status: '', page: '' })}
          >
            {TABS[name].label}
          </button>
        ))}
      </div>

      <div className="chip-row">
        <label htmlFor="status-filter" className="visually-hidden">
          Status
        </label>
        <select
          id="status-filter"
          className={status ? 'chip-select chip-on' : 'chip-select'}
          value={status ?? ''}
          onChange={(e) => update({ status: e.target.value, page: '' })}
        >
          <option value="">Any status</option>
          {tabStatuses.map((value) => (
            <option key={value} value={value}>
              {STATUS_LABELS[value]}
            </option>
          ))}
        </select>
        {me && me.activeReservationLimit !== null && (
          <span className="counter-line">
            Active: {me.activeReservationCount} of {me.activeReservationLimit}
          </span>
        )}
      </div>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      {!result && !error && <p className="page-status">Loading…</p>}

      {result && result.data.length === 0 && (
        <p className="page-status">
          {tab === 'upcoming' && !status ? (
            <>
              You have no upcoming reservations. <Link to="/resources">Find a resource</Link>
            </>
          ) : (
            'No reservations here.'
          )}
        </p>
      )}

      {result && (
        <ul className="resource-list">
          {result.data.map((reservation) => (
            <ReservationCard key={reservation.id} reservation={reservation} now={now} onCancelled={replace} />
          ))}
        </ul>
      )}

      {pages > 1 && (
        <nav className="pager" aria-label="Result pages">
          <button type="button" disabled={page <= 1} onClick={() => update({ page: String(page - 1) })}>
            Previous
          </button>
          <span>
            Page {page} of {pages}
          </span>
          <button type="button" disabled={page >= pages} onClick={() => update({ page: String(page + 1) })}>
            Next
          </button>
        </nav>
      )}
    </section>
  )
}

/** One reservation. Cancelling takes two taps: "Cancel", then "Yes, cancel" (UC-04 steps 2 and 3: the system asks, the user confirms). */
function ReservationCard({ reservation, now, onCancelled }: { reservation: ReservationDto; now: number; onCancelled: (r: ReservationDto) => void }) {
  const [confirming, setConfirming] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // T6/T7 in the state machine: PENDING_APPROVAL and CONFIRMED can be cancelled, and only before the start (R6).
  const cancellable =
    (reservation.status === 'PENDING_APPROVAL' || reservation.status === 'CONFIRMED') && new Date(reservation.startTime).getTime() > now

  async function cancel() {
    setSending(true)
    setError(null)
    try {
      onCancelled(await api.reservations.cancel(reservation.id))
    } catch (err) {
      // e.g. RULE_R6_CANCEL_AFTER_START if the start passed while the page was open.
      setError(messageOf(err))
      setSending(false)
      setConfirming(false)
    }
  }

  return (
    <li className="card reservation-card">
      <div className="resource-title">
        <h2>{reservation.resource.name}</h2>
        <StatusBadge status={reservation.status} />
      </div>
      <p className="when">
        <Icon name="clock" size={18} />
        {formatSlot(reservation.startTime, reservation.endTime, now)}
      </p>
      <p className="resource-facts">
        {reservation.resource.location}
        {reservation.purpose && ` · ${reservation.purpose}`}
      </p>

      {reservation.status === 'PENDING_APPROVAL' && <p className="note-warning">Waiting for admin approval</p>}
      {reservation.checkIn && (
        <p className="note-info">
          Checked in at {formatTime(reservation.checkIn.checkedInAt)} ({reservation.checkIn.method === 'QR_SCAN' ? 'QR code' : 'door code'})
        </p>
      )}
      {reservation.status === 'REJECTED' && reservation.rejectionReason && (
        <p className="note-danger">Reason: {reservation.rejectionReason}</p>
      )}
      {reservation.status === 'NO_SHOW' && <p className="note-danger">No check-in within 15 minutes of the start.</p>}
      {reservation.status === 'CANCELLED' && reservation.cancelledAt && (
        <p className="field-hint">Cancelled on {formatDateTime(reservation.cancelledAt)}</p>
      )}

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      {cancellable && !confirming && (
        <div className="card-actions">
          <button type="button" className="button-danger" onClick={() => setConfirming(true)}>
            Cancel
          </button>
        </div>
      )}
      {cancellable && confirming && (
        <div className="card-actions">
          <span>Cancel this reservation?</span>
          <button type="button" className="button-danger-solid" onClick={cancel} disabled={sending}>
            {sending ? 'Cancelling…' : 'Yes, cancel'}
          </button>
          <button type="button" className="button-secondary" onClick={() => setConfirming(false)} disabled={sending}>
            Keep it
          </button>
        </div>
      )}
    </li>
  )
}
