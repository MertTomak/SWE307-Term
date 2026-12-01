import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router'
import { ApiError } from '../../api/client'
import { api } from '../../api/endpoints'
import type { AdminResourceDto, Page, ResourceType, UpdateResourceRequest } from '../../api/types'
import { Icon } from '../../components/Icon'
import { TypeTile } from '../../components/ResourceSummary'
import { messageOf, RESOURCE_TYPE_LABELS, resourceFacts } from '../../lib/labels'

// UC-07 Manage resources · E17 api.admin.resources · E18 api.admin.createResource · E19 api.admin.updateResource
// FR-49, FR-50, FR-51, FR-31 · design: 5.7_ui-06-admin-resources_Arzum.png · tests: TC-44, TC-45
// The server makes the QR token and the 6-digit door code (FR-50); the admin only sees and prints them.
// The type cannot be changed after creation (R5 depends on it), so the edit form has no type field.
// A resource is deactivated, never deleted (FR-51).

const PAGE_SIZE = 20
const TYPES: ResourceType[] = ['ROOM', 'LAB', 'EQUIPMENT']

/** VALIDATION_ERROR answers list the wrong fields (5.8.4.3); show them in one sentence. */
function errorText(err: unknown): string {
  if (err instanceof ApiError && err.code === 'VALIDATION_ERROR' && Array.isArray(err.details?.fields)) {
    const fields = err.details.fields as { path?: string; message?: string }[]
    if (fields.length) return fields.map((f) => (f.path ? `${f.path}: ${f.message}` : f.message)).join(' ')
  }
  return messageOf(err)
}

export default function AdminResourcesPage() {
  const [params, setParams] = useSearchParams()
  const typeParam = params.get('type') as ResourceType | null
  const type = typeParam && TYPES.includes(typeParam) ? typeParam : null
  const q = params.get('q') ?? ''
  const page = Math.max(1, Number(params.get('page')) || 1)
  const key = `${type}|${q}|${page}`

  const [answer, setAnswer] = useState<{ key: string; result?: Page<AdminResourceDto>; error?: string } | null>(null)
  const [adding, setAdding] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const [search, setSearch] = useState(q)

  useEffect(() => {
    let stale = false
    api.admin
      .resources({ type: type ?? undefined, q: q || undefined, includeInactive: true, page, pageSize: PAGE_SIZE })
      .then((result) => !stale && setAnswer({ key, result }))
      .catch((err) => !stale && setAnswer({ key, error: messageOf(err) }))
    return () => {
      stale = true
    }
  }, [key, type, q, page])

  const current = answer?.key === key ? answer : null
  const result = current?.result ?? null
  const error = current?.error ?? null
  const pages = result ? Math.max(1, Math.ceil(result.total / result.pageSize)) : 1

  function update(changes: Record<string, string>) {
    const next = new URLSearchParams(params)
    for (const [name, value] of Object.entries(changes)) {
      if (value) next.set(name, value)
      else next.delete(name)
    }
    setParams(next)
  }

  function replace(updated: AdminResourceDto) {
    setAnswer((old) =>
      old?.result ? { ...old, result: { ...old.result, data: old.result.data.map((r) => (r.id === updated.id ? updated : r)) } } : old,
    )
  }

  function created(resource: AdminResourceDto) {
    setAdding(false)
    setNotice(`${resource.name} was added. Its door code is ${resource.checkInCode}; open "QR & code" to print the door sign.`)
    setAnswer((old) =>
      old?.result ? { ...old, result: { ...old.result, total: old.result.total + 1, data: [resource, ...old.result.data] } } : old,
    )
  }

  function submitSearch(event: FormEvent) {
    event.preventDefault()
    update({ q: search.trim(), page: '' })
  }

  return (
    <section className="page">
      {!adding && (
        <button
          type="button"
          className="button-primary button-wide"
          onClick={() => {
            setAdding(true)
            setNotice(null)
          }}
        >
          + Add resource
        </button>
      )}
      {adding && <ResourceForm onCancel={() => setAdding(false)} onSaved={created} />}

      {notice && (
        <p className="info-box" role="status">
          <Icon name="ok" />
          <span>{notice}</span>
        </p>
      )}

      <form className="chip-row admin-filters" role="search" onSubmit={submitSearch}>
        <label htmlFor="res-q" className="visually-hidden">
          Search by name or location
        </label>
        <input id="res-q" type="search" className="chip-input" placeholder="Name or location" value={search} onChange={(e) => setSearch(e.target.value)} />
        <label htmlFor="res-type" className="visually-hidden">
          Type
        </label>
        <select
          id="res-type"
          className={type ? 'chip-select chip-on' : 'chip-select'}
          value={type ?? ''}
          onChange={(e) => update({ type: e.target.value, page: '' })}
        >
          <option value="">Any type</option>
          {TYPES.map((t) => (
            <option key={t} value={t}>
              {RESOURCE_TYPE_LABELS[t]}
            </option>
          ))}
        </select>
      </form>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      {!result && !error && <p className="page-status">Loading…</p>}
      {result && result.data.length === 0 && <p className="page-status">No resources found.</p>}
      {result && result.data.length > 0 && (
        <p className="result-count">
          {result.total} {result.total === 1 ? 'resource' : 'resources'}, active and inactive
        </p>
      )}

      {result && (
        <ul className="resource-list">
          {result.data.map((resource) => (
            <ResourceCard key={resource.id} resource={resource} onChanged={replace} />
          ))}
        </ul>
      )}

      {pages > 1 && (
        <nav className="pager" aria-label="Result pages">
          <button type="button" disabled={page <= 1} onClick={() => update({ page: page - 1 > 1 ? String(page - 1) : '' })}>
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
    </section>
  )
}

function ResourceCard({ resource, onChanged }: { resource: AdminResourceDto; onChanged: (r: AdminResourceDto) => void }) {
  const [mode, setMode] = useState<'view' | 'edit' | 'codes'>('view')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function toggleActive() {
    setSending(true)
    setError(null)
    try {
      onChanged(await api.admin.updateResource(resource.id, { isActive: !resource.isActive }))
    } catch (err) {
      setError(errorText(err))
    } finally {
      setSending(false)
    }
  }

  const facts = resource.type === 'EQUIPMENT' ? ['Needs approval', resource.location].join(' · ') : resourceFacts(resource)

  return (
    <li className={mode === 'codes' ? 'card resource-admin-card print-target' : 'card resource-admin-card'}>
      <div className="resource-summary">
        <TypeTile type={resource.type} />
        <div className="resource-body">
          <div className="resource-title">
            <h2>{resource.name}</h2>
            <span className={`type-badge type-${resource.type.toLowerCase()}`}>{resource.type}</span>
          </div>
          <p className="resource-facts">{facts}</p>
          {resource.description && <p className="field-hint">{resource.description}</p>}
          <p className="badge-line">
            <span className={resource.isActive ? 'pill pill-ok' : 'pill pill-muted'}>{resource.isActive ? 'ACTIVE' : 'INACTIVE'}</span>
          </p>
        </div>
      </div>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      {mode === 'edit' ? (
        <ResourceForm
          resource={resource}
          onCancel={() => setMode('view')}
          onSaved={(updated) => {
            onChanged(updated)
            setMode('view')
          }}
        />
      ) : (
        <div className="card-actions three-buttons no-print">
          <button type="button" className="button-secondary" onClick={() => setMode('edit')} disabled={sending}>
            Edit
          </button>
          <button
            type="button"
            className={resource.isActive ? 'button-danger' : 'button-soft'}
            onClick={toggleActive}
            disabled={sending}
          >
            {sending ? 'Saving…' : resource.isActive ? 'Deactivate' : 'Activate'}
          </button>
          <button
            type="button"
            className="button-soft"
            aria-expanded={mode === 'codes'}
            onClick={() => setMode(mode === 'codes' ? 'view' : 'codes')}
          >
            {mode === 'codes' ? 'Hide codes' : 'QR & code'}
          </button>
        </div>
      )}

      {mode === 'codes' && <DoorCodes resource={resource} />}
    </li>
  )
}

/** The door sign: QR code (qrToken) and the 6-digit code for typing (FR-31, FR-33). "Print" prints only this card. */
function DoorCodes({ resource }: { resource: AdminResourceDto }) {
  const boxRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let stale = false
    // Loaded only when a door sign is opened, so the QR library stays out of the main bundle.
    import('@zxing/browser')
      .then(({ BrowserQRCodeSvgWriter }) => {
        const box = boxRef.current
        if (stale || !box) return
        const svg = new BrowserQRCodeSvgWriter().write(resource.qrToken, 220, 220)
        svg.setAttribute('role', 'img')
        svg.setAttribute('aria-label', `QR code of ${resource.name}`)
        box.replaceChildren(svg)
      })
      .catch(() => {
        if (!stale && boxRef.current) boxRef.current.textContent = 'The QR code could not be drawn. Use the 6-digit code.'
      })
    return () => {
      stale = true
    }
  }, [resource.qrToken, resource.name])

  function print() {
    document.body.classList.add('printing-door-sign')
    const done = () => {
      document.body.classList.remove('printing-door-sign')
      window.removeEventListener('afterprint', done)
    }
    window.addEventListener('afterprint', done)
    window.print()
  }

  return (
    <div className="door-codes">
      <div ref={boxRef} className="door-qr" />
      <p className="door-code-label">Or type this code on the Check-in page</p>
      <p className="door-code">{resource.checkInCode}</p>
      <p className="field-hint no-print">Check-in opens 10 minutes before the start and closes 15 minutes after it.</p>
      <button type="button" className="button-secondary no-print" onClick={print}>
        Print door sign
      </button>
    </div>
  )
}

/** Add (no `resource`) or edit (with `resource`). Edit sends only the fields that changed (E19 refuses `type`). */
function ResourceForm({
  resource,
  onCancel,
  onSaved,
}: {
  resource?: AdminResourceDto
  onCancel: () => void
  onSaved: (r: AdminResourceDto) => void
}) {
  const editing = Boolean(resource)
  const [name, setName] = useState(resource?.name ?? '')
  const [type, setType] = useState<ResourceType>(resource?.type ?? 'ROOM')
  const [location, setLocation] = useState(resource?.location ?? '')
  const [capacity, setCapacity] = useState(resource?.capacity ? String(resource.capacity) : '')
  const [description, setDescription] = useState(resource?.description ?? '')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const idPrefix = resource ? `edit-${resource.id}` : 'new'
  const needsCapacity = type !== 'EQUIPMENT'

  async function submit(event: FormEvent) {
    event.preventDefault()
    const capacityNumber = Number(capacity)
    if (!name.trim() || !location.trim()) {
      setError('Name and location are required.')
      return
    }
    if (needsCapacity && !(Number.isInteger(capacityNumber) && capacityNumber >= 1 && capacityNumber <= 10000)) {
      setError(`A ${RESOURCE_TYPE_LABELS[type].toLowerCase()} needs a capacity between 1 and 10000.`)
      return
    }
    setSending(true)
    setError(null)
    try {
      if (resource) {
        const changes: UpdateResourceRequest = {}
        if (name.trim() !== resource.name) changes.name = name.trim()
        if (location.trim() !== resource.location) changes.location = location.trim()
        if (needsCapacity && capacityNumber !== resource.capacity) changes.capacity = capacityNumber
        if ((description.trim() || null) !== resource.description) changes.description = description.trim() || null
        if (Object.keys(changes).length === 0) {
          onCancel()
          return
        }
        onSaved(await api.admin.updateResource(resource.id, changes))
      } else {
        onSaved(
          await api.admin.createResource({
            name: name.trim(),
            type,
            location: location.trim(),
            capacity: needsCapacity ? capacityNumber : null,
            description: description.trim() || undefined,
          }),
        )
      }
    } catch (err) {
      setError(errorText(err))
      setSending(false)
    }
  }

  return (
    <form className={editing ? 'resource-form' : 'card resource-form'} onSubmit={submit} noValidate>
      {!editing && <h2 className="section-title">New resource</h2>}

      <div className="field">
        <label htmlFor={`${idPrefix}-name`}>Name</label>
        <input id={`${idPrefix}-name`} type="text" maxLength={100} value={name} onChange={(e) => setName(e.target.value)} disabled={sending} required />
      </div>

      {!editing && (
        <div className="field">
          <label htmlFor={`${idPrefix}-type`}>Type</label>
          <select id={`${idPrefix}-type`} value={type} onChange={(e) => setType(e.target.value as ResourceType)} disabled={sending}>
            {TYPES.map((t) => (
              <option key={t} value={t}>
                {RESOURCE_TYPE_LABELS[t]}
              </option>
            ))}
          </select>
          <p className="field-hint">
            {type === 'EQUIPMENT' ? 'Equipment reservations wait for your approval (R5).' : 'Reservations are confirmed at once.'} The type cannot be changed later.
          </p>
        </div>
      )}

      <div className="field">
        <label htmlFor={`${idPrefix}-location`}>Location</label>
        <input
          id={`${idPrefix}-location`}
          type="text"
          maxLength={200}
          placeholder="e.g. Block B, floor 1"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          disabled={sending}
          required
        />
      </div>

      {needsCapacity && (
        <div className="field">
          <label htmlFor={`${idPrefix}-capacity`}>Capacity (people)</label>
          <input
            id={`${idPrefix}-capacity`}
            type="number"
            min={1}
            max={10000}
            inputMode="numeric"
            value={capacity}
            onChange={(e) => setCapacity(e.target.value)}
            disabled={sending}
            required
          />
        </div>
      )}

      <div className="field">
        <label htmlFor={`${idPrefix}-description`}>Description (optional)</label>
        <textarea
          id={`${idPrefix}-description`}
          rows={2}
          maxLength={1000}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          disabled={sending}
        />
      </div>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <div className="card-actions two-buttons">
        <button type="submit" className="button-primary" disabled={sending}>
          {sending ? 'Saving…' : editing ? 'Save changes' : 'Add resource'}
        </button>
        <button type="button" className="button-secondary" onClick={onCancel} disabled={sending}>
          Cancel
        </button>
      </div>
    </form>
  )
}
