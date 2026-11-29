import { useEffect, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router'
import { api } from '../../api/endpoints'
import type { Page, ResourceDto, ResourceType } from '../../api/types'
import { CAMPUS_USER_ROLES } from '../../auth/roles'
import { useAuth } from '../../auth/useAuth'
import { ResourceSummary } from '../../components/ResourceSummary'
import { messageOf, RESOURCE_TYPE_LABELS } from '../../lib/labels'

// UC-02 Search resources · E04 api.resources.search · FR-07 to FR-10 · design: 5.7_ui-02-search_Arzum.png
// The filters live in the address (?q=lab&type=LAB&minCapacity=10&page=2), so "Back" from a resource
// returns to the same results, and a search can be shared as a link.
// Not in the API, so not on this page: the location and date filters and the "available today" line of the design.
// Availability is on the resource page (E06).

const PAGE_SIZE = 10
const TYPES = Object.keys(RESOURCE_TYPE_LABELS) as ResourceType[]

export default function ResourceSearchPage() {
  const { user } = useAuth()
  const canReserve = user ? CAMPUS_USER_ROLES.includes(user.role) : false
  const [params, setParams] = useSearchParams()

  // What the search uses: read from the address.
  const q = params.get('q') ?? ''
  const type = (params.get('type') ?? '') as ResourceType | ''
  const minCapacity = params.get('minCapacity') ?? ''
  const page = Math.max(1, Number(params.get('page')) || 1)

  // What the user is typing: copied into the address only on "Search".
  const [qInput, setQInput] = useState(q)
  const [capacityInput, setCapacityInput] = useState(minCapacity)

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
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value)
      else next.delete(key)
    }
    setParams(next)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    update({ q: qInput.trim(), minCapacity: capacityInput.replace(/\D/g, ''), page: '' })
  }

  const pages = result ? Math.max(1, Math.ceil(result.total / result.pageSize)) : 1

  return (
    <section className="page">
      <h1>Find resources</h1>

      <form className="search-form" onSubmit={handleSubmit} role="search">
        <div className="field search-text">
          <label htmlFor="search-q">Name or location</label>
          <input id="search-q" type="search" value={qInput} onChange={(e) => setQInput(e.target.value)} placeholder="e.g. A-101, Block B, projector" />
        </div>
        <div className="search-filters">
          <div className="field">
            <label htmlFor="search-type">Type</label>
            <select id="search-type" value={type} onChange={(e) => update({ type: e.target.value, page: '' })}>
              <option value="">All types</option>
              {TYPES.map((value) => (
                <option key={value} value={value}>
                  {RESOURCE_TYPE_LABELS[value]}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="search-capacity">At least … people</label>
            <input
              id="search-capacity"
              type="number"
              inputMode="numeric"
              min={1}
              value={capacityInput}
              onChange={(e) => setCapacityInput(e.target.value)}
            />
          </div>
        </div>
        <button type="submit" className="button-primary">
          Search
        </button>
      </form>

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
                <ResourceSummary resource={resource} />
                <div className="card-actions">
                  <Link className="button-link" to={`/resources/${resource.id}`}>
                    Availability
                  </Link>
                  {canReserve && resource.isActive && (
                    <Link className="button-link button-link-primary" to={`/reservations/new?resourceId=${resource.id}`}>
                      Reserve
                    </Link>
                  )}
                </div>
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
