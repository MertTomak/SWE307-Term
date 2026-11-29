import type { ResourceDto } from '../api/types'
import { RESOURCE_TYPE_LABELS, resourceFacts } from '../lib/labels'

/** Name, type badge and the short facts of a resource. Used on the search, detail and reservation pages. */
export function ResourceSummary({ resource, heading = 'h2' }: { resource: ResourceDto; heading?: 'h1' | 'h2' }) {
  const Heading = heading
  return (
    <div className="resource-summary">
      <div className="resource-title">
        <Heading>{resource.name}</Heading>
        <span className={`type-badge type-${resource.type.toLowerCase()}`}>{RESOURCE_TYPE_LABELS[resource.type]}</span>
      </div>
      <p className="resource-facts">{resourceFacts(resource)}</p>
      {!resource.isActive && <p className="field-error">This resource cannot be booked at the moment.</p>}
    </div>
  )
}
