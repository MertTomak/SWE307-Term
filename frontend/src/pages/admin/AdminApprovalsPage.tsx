import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { api } from '../../api/endpoints'
import type { AdminReservationDto, Page, ReservationDto } from '../../api/types'
import { Icon } from '../../components/Icon'
import { TypeTile } from '../../components/ResourceSummary'
import { StatusBadge } from '../../components/StatusBadge'
import { messageOf } from '../../lib/labels'
import { formatSlot } from '../../lib/time'

// UC-06 Approve or reject an equipment reservation · E14 api.admin.pendingReservations · E15 approve · E16 reject
// FR-44 to FR-48 · design: 5.7_ui-07-admin-approvals_Arzum.png · tests: TC-41, TC-42, TC-43
// The server lists PENDING_APPROVAL reservations, the earliest start first. A decision is possible only
// before the start (state machine T3/T4, H41); after the start J4 rejects the request automatically (D4).

const PAGE_SIZE = 20
const REASON_MAX = 500

export default function AdminApprovalsPage() {
  const [params, setParams] = useSearchParams()
  const page = Math.max(1, Number(params.get('page')) || 1)
  const [answer, setAnswer] = useState<{ page: number; result?: Page<AdminReservationDto>; error?: string } | null>(null)
  const [done, setDone] = useState<string | null>(null)
  const [now] = useState(() => Date.now())

  useEffect(() => {
    let stale = false
    api.admin
      .pendingReservations({ page, pageSize: PAGE_SIZE })
      .then((result) => !stale && setAnswer({ page, result }))
      .catch((err) => !stale && setAnswer({ page, error: messageOf(err) }))
    return () => {
      stale = true
    }
  }, [page])

  const current = answer?.page === page ? answer : null
  const result = current?.result ?? null
  const error = current?.error ?? null
  const pages = result ? Math.max(1, Math.ceil(result.total / result.pageSize)) : 1

  /** A decided request leaves the list; the count at the top goes down by one. */
  function decided(updated: ReservationDto, request: AdminReservationDto) {
    setAnswer((old) =>
      old?.result
        ? { ...old, result: { ...old.result, total: old.result.total - 1, data: old.result.data.filter((r) => r.id !== updated.id) } }
        : old,
    )
    setDone(
      updated.status === 'CONFIRMED'
        ? `Approved: ${request.resource.name} for ${request.user.fullName}. The requester was notified.`
        : `Rejected: ${request.resource.name} for ${request.user.fullName}. The requester was notified with your reason.`,
    )
  }

  return (
    <section className="page">
      {result && (
        <p className="result-count">
          {result.total === 0
            ? 'No equipment requests waiting'
            : `${result.total} equipment ${result.total === 1 ? 'request' : 'requests'} waiting`}
        </p>
      )}

      {done && (
        <p className="info-box" role="status">
          <Icon name="ok" />
          <span>{done}</span>
        </p>
      )}

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      {!result && !error && <p className="page-status">Loading…</p>}
      {result && result.data.length === 0 && result.total === 0 && (
        <p className="page-status">Nothing to decide. New equipment requests appear here.</p>
      )}

      {result && (
        <ul className="resource-list">
          {result.data.map((request) => (
            <ApprovalCard key={request.id} request={request} now={now} onDecided={(r) => decided(r, request)} />
          ))}
        </ul>
      )}

      {pages > 1 && (
        <nav className="pager" aria-label="Result pages">
          <button type="button" disabled={page <= 1} onClick={() => setParams(page - 1 > 1 ? { page: String(page - 1) } : {})}>
            Previous
          </button>
          <span>
            Page {page} of {pages}
          </span>
          <button type="button" disabled={page >= pages} onClick={() => setParams({ page: String(page + 1) })}>
            Next
          </button>
        </nav>
      )}
    </section>
  )
}

/** One request. Rejecting takes two steps: "Reject" opens the reason field, "Confirm rejection" sends it (FR-30: the reason is required). */
function ApprovalCard({ request, now, onDecided }: { request: AdminReservationDto; now: number; onDecided: (r: ReservationDto) => void }) {
  const [rejecting, setRejecting] = useState(false)
  const [reason, setReason] = useState('')
  const [reasonError, setReasonError] = useState<string | null>(null)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const started = new Date(request.startTime).getTime() <= now

  async function send(action: () => Promise<ReservationDto>) {
    setSending(true)
    setError(null)
    try {
      onDecided(await action())
    } catch (err) {
      // e.g. RESERVATION_ALREADY_STARTED, or INVALID_STATE_TRANSITION when another admin decided first (TC-43).
      setError(messageOf(err))
      setSending(false)
    }
  }

  function confirmRejection() {
    const text = reason.trim()
    if (!text) {
      setReasonError('Write a reason. The requester sees it in the notification.')
      return
    }
    setReasonError(null)
    void send(() => api.admin.reject(request.id, text))
  }

  const reasonId = `reason-${request.id}`

  return (
    <li className="card approval-card">
      <div className="resource-summary">
        <TypeTile type={request.resource.type} />
        <div className="resource-body">
          <div className="resource-title">
            <h2>{request.resource.name}</h2>
          </div>
          <p className="resource-facts">
            {request.user.fullName} · {request.user.email}
          </p>
          <p className="badge-line">
            <StatusBadge status={request.status} />
          </p>
        </div>
      </div>

      <p className="when">
        <Icon name="clock" size={18} />
        {formatSlot(request.startTime, request.endTime, now)}
      </p>
      <p className="resource-facts">
        {request.resource.location}
        {request.purpose && ` · ${request.purpose}`}
      </p>
      {started && <p className="note-warning">The start time has passed; the request can no longer be decided.</p>}

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      {!rejecting && (
        <div className="card-actions two-buttons">
          <button type="button" className="button-primary" onClick={() => send(() => api.admin.approve(request.id))} disabled={sending || started}>
            {sending ? 'Saving…' : 'Approve'}
          </button>
          <button type="button" className="button-danger" onClick={() => setRejecting(true)} disabled={sending || started}>
            Reject
          </button>
        </div>
      )}

      {rejecting && (
        <>
          <div className="field reject-field">
            <label htmlFor={reasonId}>Reason for rejection (required)</label>
            <textarea
              id={reasonId}
              rows={3}
              maxLength={REASON_MAX}
              placeholder="Tell the requester why it was rejected"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              aria-invalid={reasonError ? true : undefined}
              aria-describedby={reasonError ? `${reasonId}-error` : undefined}
              disabled={sending}
              autoFocus
            />
            {reasonError && (
              <p id={`${reasonId}-error`} className="field-error">
                {reasonError}
              </p>
            )}
          </div>
          <div className="card-actions two-buttons">
            <button type="button" className="button-danger-solid" onClick={confirmRejection} disabled={sending}>
              {sending ? 'Rejecting…' : 'Confirm rejection'}
            </button>
            <button
              type="button"
              className="button-secondary"
              onClick={() => {
                setRejecting(false)
                setReasonError(null)
              }}
              disabled={sending}
            >
              Cancel
            </button>
          </div>
        </>
      )}
    </li>
  )
}
