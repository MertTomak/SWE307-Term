import type { ReservationStatus } from '../api/types'
import { STATUS_LABELS } from '../lib/labels'

/** Coloured label of a reservation state. The tooltip keeps the API's word, the one used in the report and the database. */
export function StatusBadge({ status }: { status: ReservationStatus }) {
  return (
    <span className={`status-badge status-${status.toLowerCase().replaceAll('_', '-')}`} title={status}>
      {STATUS_LABELS[status]}
    </span>
  )
}
