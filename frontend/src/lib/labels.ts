import { ApiError } from '../api/client'
import type { NotificationType, ReservationStatus, ResourceDto, ResourceType } from '../api/types'

// Words shown on screen for the API's values. Kept apart from the components, so a component file
// exports only components (needed for React fast refresh).

export const RESOURCE_TYPE_LABELS: Record<ResourceType, string> = {
  ROOM: 'Room',
  LAB: 'Lab',
  EQUIPMENT: 'Equipment',
}

/** One label per reservation state (5.7 state machine). */
export const STATUS_LABELS: Record<ReservationStatus, string> = {
  PENDING_APPROVAL: 'Waiting for approval',
  CONFIRMED: 'Confirmed',
  CHECKED_IN: 'Checked in',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
  NO_SHOW: 'No-show',
  REJECTED: 'Rejected',
}

/** Title and colour of each notification type (FR-22, FR-30, FR-42, FR-47). The sentence itself comes from the server. */
export const NOTIFICATION_KINDS: Record<NotificationType, { title: string; tone: 'ok' | 'info' | 'warning' | 'danger' }> = {
  RESERVATION_CONFIRMED: { title: 'Reservation confirmed', tone: 'ok' },
  RESERVATION_PENDING: { title: 'Waiting for approval', tone: 'warning' },
  RESERVATION_APPROVED: { title: 'Equipment request approved', tone: 'ok' },
  RESERVATION_REJECTED: { title: 'Equipment request rejected', tone: 'danger' },
  RESERVATION_CANCELLED: { title: 'Reservation cancelled', tone: 'info' },
  CHECK_IN_REMINDER: { title: 'Check-in is open', tone: 'info' },
  NO_SHOW_RECORDED: { title: 'No-show recorded', tone: 'danger' },
  PENALTY_APPLIED: { title: 'Booking is blocked', tone: 'danger' },
}

/** "Capacity 6 · Block B, floor 1" (equipment has no capacity). */
export function resourceFacts(resource: Pick<ResourceDto, 'capacity' | 'location'>): string {
  return [resource.capacity ? `Capacity ${resource.capacity}` : null, resource.location].filter(Boolean).join(' · ')
}

/** The server's sentence for an ApiError (5.8.4.3); a general sentence for anything else. */
export function messageOf(error: unknown): string {
  return error instanceof ApiError ? error.message : 'Something went wrong. Please try again.'
}
