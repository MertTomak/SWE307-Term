import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { api } from '../../api/endpoints'
import type { NotificationDto, NotificationPage } from '../../api/types'
import { messageOf, NOTIFICATION_KINDS } from '../../lib/labels'
import { formatAgo } from '../../lib/time'
import { announceUnreadChanged } from '../../lib/unread'

// UC-10 steps 7 to 9 · E12 api.notifications.list · E13 api.notifications.markRead · FR-28, FR-29
// Design: 5.7_ui-11-notifications_Arzum.png · test: TC-28
// The server writes the notifications (on confirm, approve, reject, cancel, no-show, penalty) and sorts them
// newest first; it also counts the unread ones (unreadCount), so the page does not count them itself.

const PAGE_SIZE = 20

export default function NotificationsPage() {
  const [params, setParams] = useSearchParams()
  const unreadOnly = params.get('unread') === '1'
  const page = Math.max(1, Number(params.get('page')) || 1)

  const key = `${unreadOnly}|${page}`
  const [answer, setAnswer] = useState<{ key: string; result?: NotificationPage; error?: string } | null>(null)
  const [now] = useState(() => Date.now())
  const [markError, setMarkError] = useState<string | null>(null)

  useEffect(() => {
    let stale = false
    api.notifications
      .list({ unreadOnly: unreadOnly || undefined, page, pageSize: PAGE_SIZE })
      .then((result) => !stale && setAnswer({ key, result }))
      .catch((err) => !stale && setAnswer({ key, error: messageOf(err) }))
    return () => {
      stale = true
    }
  }, [key, unreadOnly, page])

  const current = answer?.key === key ? answer : null
  const result = current?.result ?? null
  const error = current?.error ?? null
  const pages = result ? Math.max(1, Math.ceil(result.total / result.pageSize)) : 1

  /** E13: the server answers with the notification, now isRead = true. The item stays in the list until the next load. */
  async function markRead(notification: NotificationDto) {
    setMarkError(null)
    try {
      const updated = await api.notifications.markRead(notification.id)
      setAnswer((old) =>
        old?.result
          ? {
              ...old,
              result: {
                ...old.result,
                data: old.result.data.map((n) => (n.id === updated.id ? updated : n)),
                unreadCount: Math.max(0, old.result.unreadCount - (notification.isRead ? 0 : 1)),
              },
            }
          : old,
      )
      announceUnreadChanged()
    } catch (err) {
      setMarkError(messageOf(err))
    }
  }

  return (
    <section className="page">
      <h1>Notifications</h1>

      <div className="notification-bar">
        <p className="result-count" role="status">
          {result ? (result.unreadCount === 1 ? '1 unread' : `${result.unreadCount} unread`) : ' '}
        </p>
        <label className="choice">
          <input
            type="checkbox"
            checked={unreadOnly}
            onChange={(e) => setParams(e.target.checked ? { unread: '1' } : {})}
          />{' '}
          Unread only
        </label>
      </div>

      {(error || markError) && (
        <p className="form-error" role="alert">
          {error ?? markError}
        </p>
      )}
      {!result && !error && <p className="page-status">Loading…</p>}
      {result && result.data.length === 0 && (
        <p className="page-status">{unreadOnly ? 'No unread notifications.' : 'No notifications yet.'}</p>
      )}

      {result && (
        <ul className="notification-list">
          {result.data.map((notification) => {
            const kind = NOTIFICATION_KINDS[notification.type]
            return (
              <li key={notification.id} className={`card notification tone-${kind.tone}${notification.isRead ? '' : ' unread'}`}>
                <div className="notification-head">
                  <h2>
                    {!notification.isRead && <span className="unread-dot" aria-label="Unread" />}
                    {kind.title}
                  </h2>
                  <time className="field-hint" dateTime={notification.createdAt}>
                    {formatAgo(notification.createdAt, now)}
                  </time>
                </div>
                <p>{notification.message}</p>
                <div className="card-actions">
                  {!notification.isRead && (
                    <button type="button" className="button-secondary" onClick={() => markRead(notification)}>
                      Mark as read
                    </button>
                  )}
                  {notification.reservationId && (
                    <Link className="button-link" to="/my-reservations?tab=all">
                      My reservations
                    </Link>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {pages > 1 && (
        <nav className="pager" aria-label="Result pages">
          <button type="button" disabled={page <= 1} onClick={() => setParams({ ...(unreadOnly ? { unread: '1' } : {}), page: String(page - 1) })}>
            Previous
          </button>
          <span>
            Page {page} of {pages}
          </span>
          <button type="button" disabled={page >= pages} onClick={() => setParams({ ...(unreadOnly ? { unread: '1' } : {}), page: String(page + 1) })}>
            Next
          </button>
        </nav>
      )}
    </section>
  )
}
