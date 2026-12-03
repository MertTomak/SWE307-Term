import { useEffect, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router'
import { api } from '../../api/endpoints'
import type { Page, ResourceDto, ResourceType } from '../../api/types'
import { CAMPUS_USER_ROLES } from '../../auth/roles'
import { useAuth } from '../../auth/useAuth'
import { Icon } from '../../components/Icon'
import { ResourceSummary } from '../../components/ResourceSummary'
import { messageOf, RESOURCE_TYPE_LABELS } from '../../lib/labels'

// UC-02 Search resources · E04 api.resources.search · FR-07 to FR-10 · design: 5.7_ui-02-search_Arzum.png
// The filters live in the address (?q=lab&type=LAB&minCapacity=10&page=2), so "Back" from a resource
// returns to the same results, and a search can be shared as a link.
// Not in the API, so not on this page: the location and date filters and the "available today" line of the design.
// The free hours are on the resource's availability page (E06), opened with "See free hours".

const PAGE_SIZE = 10
const TYPES = Object.keys(RESOURCE_TYPE_LABELS) as ResourceType[]
/** Choices of the "Capacity" filter: at least this many people. */
const CAPACITIES = [2, 4, 6, 10, 20, 30, 50]

export default function ResourceSearchPage() {
  const { user } = useAuth()
  const canReserve = user ? CAMPUS_USER_ROLES.includes(user.role) : false
  const [params, setParams] = useSearchParams()

  // What the search uses: read from the address.
  const q = params.get('q') ?? ''
  const type = (params.get('type') ?? '') as ResourceType | ''
  const minCapacity = params.get('minCapacity') ?? ''
  const page = Math.max(1, Number(params.get('page')) || 1)

  // What the user is typing: copied into the address on Enter.
  const [qInput, setQInput] = useState(q)

  // The last answer, with the search it belongs to. While the address shows a newer search,
  // the old answer does not match `key`, so the page shows "Loading…".
  const key = `${q}|${type}|${minCapacity}|${page}`
  const [answer, setAnswer] = useState<{ key: string; result?: Page<ResourceDto>; error?: string } | null>(null)

  // Load again whenever the address changes. `stale` drops the answer of an older search
  // that arrives after a newer one.
  useEffect(() => {
    let stale = false
    api.resources
      .search({ q: q || undefined, type: type || undefined, minCapacity: minCapacity ? Number(minCapacity) : undefined, page, pageSize: PAGE_SIZE })
      .then((result) => !stale && setAnswer({ key, result }))
      .catch((err) => !stale && setAnswer({ key, error: messageOf(err) }))
    return () => {
      stale = true
    }
  }, [key, q, type, minCapacity, page])

  const current = answer?.key === key ? answer : null
  const result = current?.result ?? null
  const error = current?.error ?? null

  /** Writes the new filters into the address; the effect above then loads. Page 1 for a new search. */
  function update(changes: Record<string, string>) {
    const next = new URLSearchParams(params)
    for (const [name, value] of Object.entries(changes)) {
      if (value) next.set(name, value)
      else next.delete(name)
    }
    setParams(next)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    update({ q: qInput.trim(), page: '' })
  }

  const pages = result ? Math.max(1, Math.ceil(result.total / result.pageSize)) : 1

  return (
    <section className="page">
      <form className="search-form" onSubmit={handleSubmit} role="search">
        <div className="field">
          <label htmlFor="search-q" className="visually-hidden">
            Name or location
          </label>
          <div className="input-with-icon">
            <Icon name="search" size={20} />
            <input
              id="search-q"
              type="search"
              enterKeyHint="search"
              value={qInput}
              onChange={(e) => setQInput(e.target.value)}
              placeholder="Search rooms, labs, equipment"
            />
          </div>
        </div>
      </form>

      <div className="chip-row">
        <label htmlFor="search-type" className="visually-hidden">
          Type
        </label>
        <select id="search-type" className={type ? 'chip-select chip-on' : 'chip-select'} value={type} onChange={(e) => update({ type: e.target.value, page: '' })}>
          <option value="">Type</option>
          {TYPES.map((value) => (
            <option key={value} value={value}>
              {RESOURCE_TYPE_LABELS[value]}
            </option>
          ))}
        </select>
        <label htmlFor="search-capacity" className="visually-hidden">
          Capacity
        </label>
        <select
          id="search-capacity"
          className={minCapacity ? 'chip-select chip-on' : 'chip-select'}
          value={minCapacity}
          onChange={(e) => update({ minCapacity: e.target.value, page: '' })}
        >
          <option value="">Capacity</option>
          {CAPACITIES.map((value) => (
            <option key={value} value={String(value)}>
              {value}+ people
            </option>
          ))}
        </select>
      </div>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      {!result && !error && <p className="page-status">Loading…</p>}

      {result && (
        <>
          <p className="result-count" role="status">
            {result.total === 1 ? '1 result' : `${result.total} results`}
          </p>
          {result.data.length === 0 && <p className="page-status">No resource matches. Try fewer words or another type.</p>}
          <ul className="resource-list">
            {result.data.map((resource) => (
              <li key={resource.id} className="card">
                <ResourceSummary resource={resource} title={<Link to={`/resources/${resource.id}`}>{resource.name}</Link>}>
                  <div className="resource-line">
                    <Link className="free-link" to={`/resources/${resource.id}`}>
                      See free hours
                    </Link>
                    {canReserve && resource.isActive && (
                      <Link className="button-link button-link-primary button-small" to={`/reservations/new?resourceId=${resource.id}`}>
                        Reserve
                      </Link>
                    )}
                  </div>
                </ResourceSummary>
              </li>
            ))}
          </ul>

          {pages > 1 && (
            <nav className="pager" aria-label="Result pages">
              <button type="button" disabled={page <= 1} onClick={() => update({ page: String(page - 1) })}>
                Previous
              </button>
              <span>
                Page {page} of {pages}
              </span>
              <button type="button" disabled={page >= pages} onClick={() => update({ page: String(page + 1) })}>
                Next
              </button>
            </nav>
          )}
        </>
      )}
    </section>
  )
}
