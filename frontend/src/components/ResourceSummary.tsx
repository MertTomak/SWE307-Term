import type { ReactNode } from 'react'
import type { ResourceDto, ResourceType } from '../api/types'
import { RESOURCE_TYPE_LABELS, resourceFacts } from '../lib/labels'
import { Icon, type IconName } from './Icon'

const TYPE_ICONS: Record<ResourceType, IconName> = { ROOM: 'room', LAB: 'lab', EQUIPMENT: 'equipment' }

/** Coloured square with the icon of the resource type (blue room, purple lab, orange equipment). */
export function TypeTile({ type }: { type: ResourceType }) {
  return (
    <span className={`type-tile type-${type.toLowerCase()}`} aria-hidden="true">
      <Icon name={TYPE_ICONS[type]} size={26} />
    </span>
  )
}

/**
 * Icon tile, name, type badge and the short facts of a resource, as in the design's resource cards.
 * Used on the search, availability and reservation pages. `title` replaces the plain name (e.g. with a link),
 * `children` adds lines under the facts.
 */
export function ResourceSummary({ resource, title, children }: { resource: ResourceDto; title?: ReactNode; children?: ReactNode }) {
  return (
    <div className="resource-summary">
      <TypeTile type={resource.type} />
      <div className="resource-body">
        <div className="resource-title">
          <h2>{title ?? resource.name}</h2>
          <span className={`type-badge type-${resource.type.toLowerCase()}`} title={RESOURCE_TYPE_LABELS[resource.type]}>
            {resource.type}
          </span>
        </div>
        <p className="resource-facts">{resourceFacts(resource)}</p>
        {!resource.isActive && <p className="note-danger">This resource cannot be booked at the moment.</p>}
        {children}
      </div>
    </div>
  )
}
