import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { api } from '../../api/endpoints'
import type { Page, PenaltyDto } from '../../api/types'
import { Icon } from '../../components/Icon'
import { messageOf } from '../../lib/labels'
import { formatDateTime } from '../../lib/time'

// UC-08 steps 7–8 Penalty list · E22 api.admin.penalties · FR-54 (R9 in FR-41)
// design: 5.7_ui-09-admin-penalties_Arzum.png · test: TC-47
// "Running" = E22 with active=true (default); "All" = active=false (H49). The server sorts by end, latest first.

const PAGE_SIZE = 20

export default function AdminPenaltiesPage() {
  const [params, setParams] = useSearchParams()
  const all = params.get('show') === 'all'
  const page = Math.max(1, Number(params.get('page')) || 1)
  const key = `${all}|${page}`
  const [answer, setAnswer] = useState<{ key: string; result?: Page<PenaltyDto>; error?: string } | null>(null)
  const [now] = useState(() => Date.now())

  useEffect(() => {
    let stale = false
    api.admin
      .penalties({ active: !all, page, pageSize: PAGE_SIZE })
      .then((result) => !stale && setAnswer({ key, result }))
      .catch((err) => !stale && setAnswer({ key, error: messageOf(err) }))
    return () => {
      stale = true
    }
  }, [key, all, page])

  const current = answer?.key === key ? answer : null
  const result = current?.result ?? null
  const error = current?.error ?? null
  const pages = result ? Math.max(1, Math.ceil(result.total / result.pageSize)) : 1

  function go(show: boolean, nextPage: number) {
    const next: Record<string, string> = {}
    if (show) next.show = 'all'
    if (nextPage > 1) next.page = String(nextPage)
    setParams(next)
  }

  return (
    <section className="page">
      <div className="alert-banner">
        <Icon name="alert" />
        <span>3 NO_SHOW in 30 days: booking blocked for 7 days (R9)</span>
      </div>

      <div className="tabs" role="tablist" aria-label="Which penalties">
        <button type="button" role="tab" aria-selected={!all} className={!all ? 'tab selected' : 'tab'} onClick={() => go(false, 1)}>
          Running
        </button>
        <button type="button" role="tab" aria-selected={all} className={all ? 'tab selected' : 'tab'} onClick={() => go(true, 1)}>
          All
        </button>
      </div>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      {!result && !error && <p className="page-status">Loading…</p>}
      {result && result.data.length === 0 && (
        <p className="page-status">{all ? 'No penalties yet.' : 'Nobody is blocked at the moment.'}</p>
      )}

      {result && (
        <ul className="resource-list">
          {result.data.map((penalty) => (
            <PenaltyCard key={penalty.id} penalty={penalty} now={now} />
          ))}
        </ul>
      )}

      {pages > 1 && (
        <nav className="pager" aria-label="Result pages">
          <button type="button" disabled={page <= 1} onClick={() => go(all, page - 1)}>
            Previous
          </button>
          <span>
            Page {page} of {pages}
          </span>
          <button type="button" disabled={page >= pages} onClick={() => go(all, page + 1)}>
            Next
          </button>
        </nav>
      )}
    </section>
  )
}

/** "Ayşe Yılmaz" → "AY" for the round avatar of the design. */
function initials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/)
  const letters = parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : parts[0].slice(0, 2)
  return letters.toLocaleUpperCase('tr-TR')
}

function PenaltyCard({ penalty, now }: { penalty: PenaltyDto; now: number }) {
  const [open, setOpen] = useState(false)
  const running = new Date(penalty.startsAt).getTime() <= now && now < new Date(penalty.endsAt).getTime()
  const detailsId = `penalty-${penalty.id}`

  return (
    <li className="card penalty-card">
      <div className="penalty-head">
        <span className="avatar avatar-small" aria-hidden="true">
          {initials(penalty.user.fullName)}
        </span>
        <div className="resource-body">
          <div className="resource-title">
            <h2>{penalty.user.fullName}</h2>
            <span className={running ? 'pill pill-danger' : 'pill pill-muted'}>{running ? 'ACTIVE' : 'ENDED'}</span>
          </div>
          <p className="resource-facts">{penalty.reason}</p>
        </div>
      </div>

      <div className="penalty-foot">
        <p className="when">
          <Icon name="clock" size={18} />
          {running ? 'Penalty ends' : 'Penalty ended'} {formatDateTime(penalty.endsAt)}
        </p>
        <button type="button" className="link-button" aria-expanded={open} aria-controls={detailsId} onClick={() => setOpen(!open)}>
          {open ? 'Hide details' : 'View details'}
        </button>
      </div>

      {open && (
        <dl id={detailsId} className="detail-list">
          <dt>E-mail</dt>
          <dd>{penalty.user.email}</dd>
          <dt>No-shows counted</dt>
          <dd>{penalty.noShowCount}</dd>
          <dt>Started</dt>
          <dd>{formatDateTime(penalty.startsAt)}</dd>
          <dt>Ends</dt>
          <dd>{formatDateTime(penalty.endsAt)}</dd>
        </dl>
      )}
    </li>
  )
}
