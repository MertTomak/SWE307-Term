import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { api } from '../../api/endpoints'
import type { MeResponse } from '../../api/types'
import { useAuth } from '../../auth/useAuth'
import { Icon } from '../../components/Icon'
import { messageOf } from '../../lib/labels'
import { formatDateTime } from '../../lib/time'

// UC-10 step 2 (active count and penalty, FR-43) · UC-01 log out (FR-06) · E03 api.auth.me
// Design: 5.7_ui-12-profile_Arzum.png. Everything on the page comes from E03; nothing is changed here.

const ROLE_WORDS = { STUDENT: 'Students', ACADEMIC_STAFF: 'Academic staff', RESOURCE_ADMIN: 'Admins' } as const

/** "Mert Tomak" → "MT" */
function initials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/)
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : '')).toLocaleUpperCase('tr-TR')
}

export default function ProfilePage() {
  const { logout } = useAuth()
  const [me, setMe] = useState<MeResponse | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let stale = false
    api.auth
      .me()
      .then((answer) => !stale && setMe(answer))
      .catch((err) => !stale && setError(messageOf(err)))
    return () => {
      stale = true
    }
  }, [])

  if (error) {
    return (
      <p className="form-error" role="alert">
        {error}
      </p>
    )
  }
  if (!me) return <p className="page-status">Loading…</p>

  const { user, activeReservationCount: count, activeReservationLimit: limit, activePenalty: penalty } = me

  return (
    <section className="page">
      <div className="card profile-card">
        <span className="avatar" aria-hidden="true">
          {initials(user.fullName)}
        </span>
        <h2>{user.fullName}</h2>
        <p>{user.email}</p>
        <span className="role-badge">{user.role}</span>
      </div>

      {limit !== null && (
        <div className="card">
          <p className="progress-head">
            <span>Active reservations</span>
            <span>
              {count} of {limit}
            </span>
          </p>
          <div
            className="progress"
            role="progressbar"
            aria-label="Active reservations"
            aria-valuemin={0}
            aria-valuemax={limit}
            aria-valuenow={count}
          >
            <span style={{ width: `${Math.min(100, (count / limit) * 100)}%` }} />
          </div>
          <p className="field-hint">
            {ROLE_WORDS[user.role]} can hold {limit} active reservations.
          </p>
        </div>
      )}

      {penalty ? (
        <div className="card status-card blocked" role="alert">
          <Icon name="alert" size={26} />
          <p>
            <strong>Booking is blocked</strong>
            {penalty.reason}. You can book again on {formatDateTime(penalty.endsAt)}.
          </p>
        </div>
      ) : (
        <div className="card status-card ok">
          <Icon name="ok" size={26} />
          <p>
            <strong>No active penalty</strong>
            You can make new reservations.
          </p>
        </div>
      )}

      <Link className="card row-link" to="/notifications">
        <Icon name="bell" />
        <span>Notifications</span>
        <Icon name="next" />
      </Link>

      <button type="button" className="button-danger button-block" onClick={logout}>
        Sign out
      </button>
    </section>
  )
}
