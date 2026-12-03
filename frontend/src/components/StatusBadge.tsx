import type { ReservationStatus } from '../api/types'
import { STATUS_LABELS } from '../lib/labels'

/**
 * Coloured label of a reservation state. As in the design (5.7_ui-04), it shows the state's own name
 * (CONFIRMED, PENDING_APPROVAL …), the word used in the state machine, the report and the database.
 * Screen readers and the tooltip get the plain-English label.
 */
export function StatusBadge({ status }: { status: ReservationStatus }) {
  return (
    <span className={`status-badge status-${status.toLowerCase().replaceAll('_', '-')}`} title={STATUS_LABELS[status]}>
      <span aria-hidden="true">{status}</span>
      <span className="visually-hidden">{STATUS_LABELS[status]}</span>
    </span>
  )
}
