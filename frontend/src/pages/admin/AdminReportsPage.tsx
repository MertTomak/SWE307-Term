import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { api } from '../../api/endpoints'
import type { NoShowReportRow, Page, ResourceType, UsageReportResponse } from '../../api/types'
import { Icon } from '../../components/Icon'
import { messageOf, RESOURCE_TYPE_LABELS } from '../../lib/labels'
import { addDays, campusToday, formatDateTime, formatDay } from '../../lib/time'

// UC-08 View usage reports · E20 api.admin.usageReport · E21 api.admin.noShowReport
// FR-52, FR-53 · design: 5.7_ui-08-admin-reports_Arzum.png · tests: TC-46, TC-47
// Formulas are the server's (5.8.4.10): per resource, occupancy = booked hours / (days × opening hours per day),
// no-show rate = NO_SHOW / reservations whose start has passed. This page only adds them up for the two cards.
// The design's "Bookings per day" chart is sample data; the API reports per resource, so the chart shows
// occupancy per resource instead.

const TYPES: ResourceType[] = ['ROOM', 'LAB', 'EQUIPMENT']
const NO_SHOW_PAGE_SIZE = 10

type Preset = '7' | '30' | 'month'

function presetRange(preset: Preset, today: string): { from: string; to: string } {
  if (preset === 'month') return { from: `${today.slice(0, 8)}01`, to: today }
  return { from: addDays(today, -(Number(preset) - 1)), to: today }
}

const percent = (value: number) => `${Math.round(value * 1000) / 10}%`

export default function AdminReportsPage() {
  const [params, setParams] = useSearchParams()
  const [today] = useState(() => campusToday())
  const fallback = presetRange('30', today)
  const from = params.get('from') || fallback.from
  const to = params.get('to') || fallback.to
  const typeParam = params.get('type') as ResourceType | null
  const type = typeParam && TYPES.includes(typeParam) ? typeParam : null
  const noShowPage = Math.max(1, Number(params.get('np')) || 1)

  const usageKey = `${from}|${to}|${type}`
  const noShowKey = `${from}|${to}|${noShowPage}`
  const [usage, setUsage] = useState<{ key: string; result?: UsageReportResponse; error?: string } | null>(null)
  const [noShows, setNoShows] = useState<{ key: string; result?: Page<NoShowReportRow>; error?: string } | null>(null)
  const periodError = from > to ? 'The start date must not be after the end date.' : null

  useEffect(() => {
    if (from > to) return
    let stale = false
    api.admin
      .usageReport({ from, to, type: type ?? undefined })
      .then((result) => !stale && setUsage({ key: usageKey, result }))
      .catch((err) => !stale && setUsage({ key: usageKey, error: messageOf(err) }))
    return () => {
      stale = true
    }
  }, [usageKey, from, to, type])

  useEffect(() => {
    if (from > to) return
    let stale = false
    api.admin
      .noShowReport({ from, to, page: noShowPage, pageSize: NO_SHOW_PAGE_SIZE })
      .then((result) => !stale && setNoShows({ key: noShowKey, result }))
      .catch((err) => !stale && setNoShows({ key: noShowKey, error: messageOf(err) }))
    return () => {
      stale = true
    }
  }, [noShowKey, from, to, noShowPage])

  const usageNow = usage?.key === usageKey ? usage : null
  const report = usageNow?.result ?? null
  const noShowNow = noShows?.key === noShowKey ? noShows : null
  const noShowResult = noShowNow?.result ?? null
  const noShowPages = noShowResult ? Math.max(1, Math.ceil(noShowResult.total / noShowResult.pageSize)) : 1

  function update(changes: Record<string, string>) {
    const next = new URLSearchParams(params)
    for (const [name, value] of Object.entries(changes)) {
      if (value) next.set(name, value)
      else next.delete(name)
    }
    setParams(next)
  }

  function choose(preset: Preset) {
    const range = presetRange(preset, today)
    update({ from: range.from, to: range.to, np: '' })
  }

  const activePreset = (['7', '30', 'month'] as Preset[]).find((p) => {
    const range = presetRange(p, today)
    return range.from === from && range.to === to
  })

  // Totals for the two cards. Every resource has the same available hours, so the overall occupancy
  // is the mean of the per-resource rates; the no-show share is over all counted reservations.
  const rows = report?.rows ?? []
  const totalReservations = rows.reduce((sum, r) => sum + r.reservationCount, 0)
  const totalNoShows = rows.reduce((sum, r) => sum + r.noShowCount, 0)
  const occupancy = rows.length ? rows.reduce((sum, r) => sum + r.occupancyRate, 0) / rows.length : 0
  const sorted = [...rows].sort((a, b) => b.occupancyRate - a.occupancyRate || a.resource.name.localeCompare(b.resource.name))
  const maxRate = Math.max(0.0001, ...rows.map((r) => r.occupancyRate))

  function exportCsv() {
    if (!report) return
    const quote = (value: string | number | null) => {
      const text = value === null ? '' : String(value)
      return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
    }
    const lines = [
      ['Resource', 'Type', 'Reservations', 'Booked hours', 'No-shows', 'Occupancy rate', 'No-show rate'],
      ...sorted.map((r) => [r.resource.name, r.resource.type, r.reservationCount, r.bookedHours, r.noShowCount, r.occupancyRate, r.noShowRate]),
    ].map((line) => line.map(quote).join(','))
    const blob = new Blob([`﻿${lines.join('\r\n')}\r\n`], { type: 'text/csv;charset=utf-8' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `campusslot-usage-${report.from}-to-${report.to}.csv`
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  }

  return (
    <section className="page">
      <div className="date-row">
        <div className="field">
          <label htmlFor="rep-from">From</label>
          <div className="input-with-icon">
            <Icon name="calendar" size={18} />
            <input id="rep-from" type="date" max={today} value={from} onChange={(e) => e.target.value && update({ from: e.target.value, np: '' })} />
          </div>
        </div>
        <div className="field">
          <label htmlFor="rep-to">To</label>
          <div className="input-with-icon">
            <Icon name="calendar" size={18} />
            <input id="rep-to" type="date" value={to} onChange={(e) => e.target.value && update({ to: e.target.value, np: '' })} />
          </div>
        </div>
      </div>

      <div className="chip-row">
        {(
          [
            ['7', 'Last 7 days'],
            ['30', 'Last 30 days'],
            ['month', 'This month'],
          ] as [Preset, string][]
        ).map(([preset, label]) => (
          <button
            key={preset}
            type="button"
            className={activePreset === preset ? 'chip chip-on' : 'chip'}
            aria-pressed={activePreset === preset}
            onClick={() => choose(preset)}
          >
            {label}
          </button>
        ))}
        <label htmlFor="rep-type" className="visually-hidden">
          Type
        </label>
        <select id="rep-type" className={type ? 'chip-select chip-on' : 'chip-select'} value={type ?? ''} onChange={(e) => update({ type: e.target.value })}>
          <option value="">All types</option>
          {TYPES.map((t) => (
            <option key={t} value={t}>
              {RESOURCE_TYPE_LABELS[t]}
            </option>
          ))}
        </select>
      </div>

      {periodError && (
        <p className="form-error" role="alert">
          {periodError}
        </p>
      )}
      {!periodError && usageNow?.error && (
        <p className="form-error" role="alert">
          {usageNow.error}
        </p>
      )}
      {!periodError && !usageNow && <p className="page-status">Loading…</p>}

      {!periodError && report && (
        <>
          <p className="result-count">
            {formatDay(report.from)} – {formatDay(report.to)}
            {type && ` · ${RESOURCE_TYPE_LABELS[type]}s only`}
          </p>

          <div className="stat-row">
            <div className="card stat-card">
              <p>Occupancy rate</p>
              <strong className="stat-blue">{percent(occupancy)}</strong>
              <span className="field-hint">mean of {rows.length} resources</span>
            </div>
            <div className="card stat-card">
              <p>No-shows</p>
              <strong className="stat-red">{totalReservations ? percent(totalNoShows / totalReservations) : '–'}</strong>
              <span className="field-hint">
                {totalNoShows} of {totalReservations} reservations
              </span>
            </div>
          </div>

          <div className="card">
            <h2 className="section-title">Occupancy per resource</h2>
            {rows.length === 0 ? (
              <p className="page-status">No resources of this type.</p>
            ) : (
              <div className="table-scroll">
              <table className="report-table">
                <thead>
                  <tr>
                    <th scope="col">Resource</th>
                    <th scope="col" className="num">
                      Bookings
                    </th>
                    <th scope="col" className="num">
                      Hours
                    </th>
                    <th scope="col">Occupancy</th>
                    <th scope="col" className="num">
                      No-show rate
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {sorted.map((row) => (
                    <tr key={row.resource.id}>
                      <th scope="row">
                        {row.resource.name}
                        <span className={`type-dot type-${row.resource.type.toLowerCase()}`} title={RESOURCE_TYPE_LABELS[row.resource.type]}>
                          {row.resource.type}
                        </span>
                      </th>
                      <td className="num">{row.reservationCount}</td>
                      <td className="num">{row.bookedHours}</td>
                      <td>
                        <span className="bar" aria-hidden="true">
                          <span style={{ width: `${(row.occupancyRate / maxRate) * 100}%` }} />
                        </span>
                        <span className="bar-value">{percent(row.occupancyRate)}</span>
                      </td>
                      <td className="num">
                        {row.noShowRate === null ? '–' : percent(row.noShowRate)}
                        {row.noShowCount > 0 && <span className="field-hint"> ({row.noShowCount})</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
            )}
            <p className="field-hint">
              Occupancy = booked hours ÷ (days × opening hours per day). No-show rate counts only reservations whose start has passed; “–” = none yet.
            </p>
          </div>
        </>
      )}

      {!periodError && (
        <div className="card">
          <h2 className="section-title">No-show report</h2>
          {noShowNow?.error && (
            <p className="form-error" role="alert">
              {noShowNow.error}
            </p>
          )}
          {!noShowNow && <p className="page-status">Loading…</p>}
          {noShowResult && noShowResult.data.length === 0 && <p className="page-status">No no-shows in this period.</p>}
          {noShowResult && noShowResult.data.length > 0 && (
            <div className="table-scroll">
            <table className="report-table">
              <thead>
                <tr>
                  <th scope="col">User</th>
                  <th scope="col" className="num">
                    No-shows
                  </th>
                  <th scope="col">Last no-show</th>
                </tr>
              </thead>
              <tbody>
                {noShowResult.data.map((row) => (
                  <tr key={row.user.id}>
                    <th scope="row">
                      {row.user.fullName}
                      <span className="field-hint cell-sub">{row.user.email}</span>
                    </th>
                    <td className="num">{row.noShowCount}</td>
                    <td>{formatDateTime(row.lastNoShowAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          )}
          {noShowPages > 1 && (
            <nav className="pager" aria-label="No-show report pages">
              <button type="button" disabled={noShowPage <= 1} onClick={() => update({ np: noShowPage - 1 > 1 ? String(noShowPage - 1) : '' })}>
                Previous
              </button>
              <span>
                Page {noShowPage} of {noShowPages}
              </span>
              <button type="button" disabled={noShowPage >= noShowPages} onClick={() => update({ np: String(noShowPage + 1) })}>
                Next
              </button>
            </nav>
          )}
        </div>
      )}

      {!periodError && report && rows.length > 0 && (
        <button type="button" className="button-soft button-wide" onClick={exportCsv}>
          Export report (CSV)
        </button>
      )}
    </section>
  )
}
