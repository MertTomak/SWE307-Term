import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { api } from '../../api/endpoints'
import type { NotificationDto, NotificationPage } from '../../api/types'
import { Icon, type IconName } from '../../components/Icon'
import { messageOf, NOTIFICATION_KINDS } from '../../lib/labels'
import { formatAgo } from '../../lib/time'
import { announceUnreadChanged } from '../../lib/unread'

// UC-10 steps 7 to 9 · E12 api.notifications.list · E13 api.notifications.markRead · FR-28, FR-29
// Design: 5.7_ui-11-notifications_Arzum.png · test: TC-28
// The server writes the notifications (on confirm, approve, reject, cancel, no-show, penalty) and sorts them
// newest first; it also counts the unread ones (unreadCount), so the page does not count them itself.
// As in the design, an unread notification has a blue dot; tapping it marks it as read (E13).

const PAGE_SIZE = 20

const TONE_ICONS: Record<'ok' | 'info' | 'warning' | 'danger', IconName> = { ok: 'ok', info: 'info', warning: 'clock', danger: 'alert' }

export default function NotificationsPage() {
  const [params, setParams] = useSearchParams()
  const page = Math.max(1, Number(params.get('page')) || 1)

  const key = String(page)
  const [answer, setAnswer] = useState<{ key: string; result?: NotificationPage; error?: string } | null>(null)
  const [now] = useState(() => Date.now())
  const [markError, setMarkError] = useState<string | null>(null)

  useEffect(() => {
    let stale = false
    api.notifications
      .list({ page, pageSize: PAGE_SIZE })
      .then((result) => !stale && setAnswer({ key, result }))
      .catch((err) => !stale && setAnswer({ key, error: messageOf(err) }))
    return () => {
      stale = true
    }
  }, [key, page])

  const current = answer?.key === key ? answer : null
  const result = current?.result ?? null
  const error = current?.error ?? null
  const pages = result ? Math.max(1, Math.ceil(result.total / result.pageSize)) : 1

  /** E13: the server answers with the notification, now isRead = true; the list and the bell count follow. */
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
                unreadCount: Math.max(0, old.result.unreadCount - 1),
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
      {result && (
        <p className="counter-line" role="status">
          {result.unreadCount === 0
            ? 'No unread notifications.'
            : `${result.unreadCount} unread · tap a notification to mark it as read.`}
        </p>
      )}

      {(error || markError) && (
        <p className="form-error" role="alert">
          {error ?? markError}
        </p>
      )}
      {!result && !error && <p className="page-status">Loading…</p>}
      {result && result.data.length === 0 && <p className="page-status">No notifications yet.</p>}

      {result && (
        <ul className="notification-list">
          {result.data.map((notification) => {
            const kind = NOTIFICATION_KINDS[notification.type]
            const content = (
              <>
                <span className="notice-icon" aria-hidden="true">
                  <Icon name={TONE_ICONS[kind.tone]} size={26} />
                </span>
                <span className="notice-body">
                  <span className="notice-title">{kind.title}</span>
                  <span className="notice-text">{notification.message}</span>
                </span>
                <time className="notice-time" dateTime={notification.createdAt}>
                  {formatAgo(notification.createdAt, now)}
                </time>
                {!notification.isRead && <span className="unread-dot" />}
              </>
            )
            return (
              <li key={notification.id}>
                {notification.isRead ? (
                  <div className={`card notification tone-${kind.tone}`}>{content}</div>
                ) : (
                  <button
                    type="button"
                    className={`card notification unread tone-${kind.tone}`}
                    onClick={() => markRead(notification)}
                    aria-label={`Unread: ${kind.title}. ${notification.message} Mark as read.`}
                  >
                    {content}
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      )}

      {pages > 1 && (
        <nav className="pager" aria-label="Result pages">
          <button type="button" disabled={page <= 1} onClick={() => setParams({ page: String(page - 1) })}>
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
