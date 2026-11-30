// The menu shows the number of unread notifications. The Notifications page tells it to read the number
// again after "Mark as read", with a plain browser event, so the two components need no shared state.

export const UNREAD_CHANGED = 'campusslot:unread-changed'

export function announceUnreadChanged() {
  window.dispatchEvent(new Event(UNREAD_CHANGED))
}
