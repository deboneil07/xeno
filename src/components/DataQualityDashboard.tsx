import { useMemo } from 'react'
import type { ValidationResult, ColumnType } from '../types'

interface DashboardProps {
  result: ValidationResult
}

function QualityRing({ score }: { score: number }) {
  const r = 50
  const circ = 2 * Math.PI * r
  const offset = circ - (score / 100) * circ
  const color = score >= 90 ? '#10B981' : score >= 70 ? '#F59E0B' : '#EF4444'
  const label = score >= 90 ? 'Excellent' : score >= 70 ? 'Needs work' : 'Poor'
  const stars = score >= 95 ? 5 : score >= 85 ? 4 : score >= 70 ? 3 : score >= 50 ? 2 : 1

  return (
    <div className="flex items-center gap-6">
      <svg width="130" height="130" viewBox="0 0 130 130" className="shrink-0">
        <circle cx="65" cy="65" r={r} fill="none" stroke="currentColor" strokeWidth="10"
          className="text-gray-200 dark:text-gray-600" />
        <circle cx="65" cy="65" r={r} fill="none" stroke={color} strokeWidth="10"
          strokeDasharray={circ} strokeDashoffset={offset}
          strokeLinecap="round" transform="rotate(-90 65 65)"
          style={{ transition: 'stroke-dashoffset 0.8s ease' }} />
        <text x="65" y="55" textAnchor="middle" fill="currentColor"
          className="text-3xl font-bold dark:text-white">{score}%</text>
        <text x="65" y="75" textAnchor="middle" fill="currentColor"
          className="text-xs dark:text-gray-300">{label}</text>
      </svg>
      <div>
        <div className="flex gap-0.5 text-xl">
          {[1, 2, 3, 4, 5].map(i => (
            <span key={i} className={i <= stars ? 'text-yellow-400' : 'text-gray-300 dark:text-gray-600'}>
              ★
            </span>
          ))}
        </div>
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
          {score}% data quality
        </p>
      </div>
    </div>
  )
}

export default function DataQualityDashboard({ result }: DashboardProps) {
  const score = result.totalRows > 0
    ? Math.round((result.validRowCount / result.totalRows) * 100)
    : 0

  const priorityIssues = useMemo(() => {
    const byCol: Record<string, { count: number; samples: string[]; colType: ColumnType }> = {}
    for (const e of result.errors) {
      if (!byCol[e.column]) {
        byCol[e.column] = { count: 0, samples: [], colType: result.columnMapping[e.column] ?? 'categorical' }
      }
      byCol[e.column].count++
      if (byCol[e.column].samples.length < 3 && !byCol[e.column].samples.includes(e.value)) {
        byCol[e.column].samples.push(e.value)
      }
    }
    return Object.entries(byCol)
      .sort((a, b) => b[1].count - a[1].count)
      .map(([column, { count, samples, colType }]) => ({
        column,
        count,
        pct: result.errors.length > 0 ? (count / result.errors.length) * 100 : 0,
        samples,
        colType,
      }))
  }, [result])

  const typeCards = useMemo(() => {
    const byType: Record<string, { total: number; invalid: number; cols: string[] }> = {
      phone: { total: 0, invalid: 0, cols: [] },
      date: { total: 0, invalid: 0, cols: [] },
      email: { total: 0, invalid: 0, cols: [] },
      numeric: { total: 0, invalid: 0, cols: [] },
    }

    for (const [col, typ] of Object.entries(result.columnMapping)) {
      if (typ === 'ignore' || typ === 'categorical') continue
      if (!byType[typ]) continue
      byType[typ].cols.push(col)
      const colErrors = result.errors.filter(e => e.column === col)
      byType[typ].invalid += colErrors.length
    }

    byType.phone.total = result.totalRows * byType.phone.cols.length
    byType.date.total = result.totalRows * byType.date.cols.length
    byType.email.total = result.totalRows * byType.email.cols.length
    byType.numeric.total = result.totalRows * byType.numeric.cols.length

    // For numeric, compute range from valid data
    const numericCols = Object.entries(result.columnMapping)
      .filter(([, t]) => t === 'numeric').map(([c]) => c)
    let numericRange = ''
    if (numericCols.length > 0 && result.validData.length > 0) {
      const vals = result.validData
        .map(r => parseFloat((r[numericCols[0]] ?? '').replace(/[,$€£¥\s]/g, '')))
        .filter(v => !isNaN(v))
      if (vals.length > 0) {
        const min = Math.min(...vals)
        const max = Math.max(...vals)
        numericRange = `$${min.toFixed(2)} – $${max.toFixed(2)}`
      }
    }

    return [
      {
        key: 'phone', icon: '📞', title: 'Phone',
        cols: byType.phone.cols.join(', ') || '—',
        valid: byType.phone.total - byType.phone.invalid,
        invalid: byType.phone.invalid,
        color: 'bg-blue-50 dark:bg-blue-900/20 border-blue-100 dark:border-blue-800',
        textColor: 'text-blue-700 dark:text-blue-300',
      },
      {
        key: 'date', icon: '📅', title: 'Date',
        cols: byType.date.cols.join(', ') || '—',
        valid: byType.date.total - byType.date.invalid,
        invalid: byType.date.invalid,
        color: 'bg-green-50 dark:bg-green-900/20 border-green-100 dark:border-green-800',
        textColor: 'text-green-700 dark:text-green-300',
      },
      {
        key: 'email', icon: '✉', title: 'Email',
        cols: byType.email.cols.join(', ') || '—',
        valid: byType.email.total - byType.email.invalid,
        invalid: byType.email.invalid,
        color: 'bg-purple-50 dark:bg-purple-900/20 border-purple-100 dark:border-purple-800',
        textColor: 'text-purple-700 dark:text-purple-300',
      },
      {
        key: 'numeric', icon: '🔢', title: 'Numeric',
        cols: numericCols.join(', ') || '—',
        valid: byType.numeric.total - byType.numeric.invalid,
        invalid: byType.numeric.invalid,
        extra: numericRange,
        color: 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-100 dark:border-yellow-800',
        textColor: 'text-yellow-700 dark:text-yellow-300',
      },
    ]
  }, [result])

  const empty = result.totalRows === 0

  return (
    <div className="space-y-6">
      {/* Quality Score */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 flex flex-wrap items-center gap-6">
        <QualityRing score={score} />
        <div className="flex flex-wrap gap-4 text-sm">
          {[
            { label: 'Total Rows', value: result.totalRows.toLocaleString(), color: '' },
            { label: 'Valid', value: result.validRowCount.toLocaleString(), color: 'text-green-600 dark:text-green-400' },
            { label: 'Invalid', value: result.invalidRowCount.toLocaleString(), color: 'text-red-600 dark:text-red-400' },
            { label: 'Total Errors', value: result.errors.length.toLocaleString(), color: '' },
          ].map(s => (
            <div key={s.label} className="pr-4 border-r border-gray-200 dark:border-gray-700 last:border-0">
              <p className="text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wider">{s.label}</p>
              <p className={`text-xl font-bold ${s.color || 'text-gray-900 dark:text-gray-100'}`}>{s.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Priority Issues */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
        <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-4 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-red-500" />
          Priority Issues to Fix
        </h3>
        {empty || priorityIssues.length === 0 ? (
          <p className="text-gray-400 dark:text-gray-500 text-sm py-6 text-center">
            {empty ? 'No data' : 'No issues found — data is clean!'}
          </p>
        ) : (
          <div className="space-y-4">
            {priorityIssues.map(issue => (
              <div key={issue.column}>
                <div className="flex justify-between items-start mb-1">
                  <div>
                    <span className="font-mono text-sm font-medium text-gray-800 dark:text-gray-200">{issue.column}</span>
                    <span className={`ml-2 text-xs px-1.5 py-0.5 rounded-full ${
                      issue.colType === 'phone' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300' :
                      issue.colType === 'date' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300' :
                      issue.colType === 'email' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300' :
                      'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400'
                    }`}>{issue.colType}</span>
                  </div>
                  <span className="text-sm font-medium text-red-600 dark:text-red-400">
                    {issue.count.toLocaleString()} errors ({issue.pct.toFixed(0)}%)
                  </span>
                </div>
                <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-2 mb-1">
                  <div
                    className="bg-red-500 h-2 rounded-full transition-all"
                    style={{ width: `${issue.pct}%` }}
                  />
                </div>
                {issue.samples.length > 0 && (
                  <p className="text-xs text-gray-400 dark:text-gray-500 font-mono truncate">
                    Sample: {issue.samples.map(s => `"${s}"`).join(', ')}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Error Breakdown */}
      <div className="grid grid-cols-2 gap-4">
        {(() => {
          const missing = result.errors.filter(e => e.error === 'Missing required value').length
          const format = result.errors.length - missing
          return (
            <>
              <div className="bg-white dark:bg-gray-800 rounded-xl border border-orange-200 dark:border-orange-800 p-4">
                <p className="text-xs font-medium text-orange-600 dark:text-orange-400 uppercase tracking-wider">Missing Values</p>
                <p className="text-2xl font-bold text-orange-700 dark:text-orange-300 mt-1">{missing.toLocaleString()}</p>
                <p className="text-xs text-orange-500 dark:text-orange-400 mt-0.5">
                  {result.errors.length > 0 ? `${(missing / result.errors.length * 100).toFixed(0)}% of all errors` : '—'}
                </p>
              </div>
              <div className="bg-white dark:bg-gray-800 rounded-xl border border-red-200 dark:border-red-800 p-4">
                <p className="text-xs font-medium text-red-600 dark:text-red-400 uppercase tracking-wider">Format Errors</p>
                <p className="text-2xl font-bold text-red-700 dark:text-red-300 mt-1">{format.toLocaleString()}</p>
                <p className="text-xs text-red-500 dark:text-red-400 mt-0.5">
                  {result.errors.length > 0 ? `${(format / result.errors.length * 100).toFixed(0)}% of all errors` : '—'}
                </p>
              </div>
            </>
          )
        })()}
      </div>

      {/* Validation by Type */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {typeCards.map(card => (
          <div key={card.key} className={`rounded-xl border p-4 ${card.color}`}>
            <div className="flex items-center gap-2 mb-2">
              <span>{card.icon}</span>
              <span className="font-semibold text-sm text-gray-800 dark:text-gray-200">{card.title}</span>
            </div>
            {card.cols !== '—' ? (
              <>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-2 font-mono">Columns: {card.cols}</p>
                <div className="flex gap-3 text-sm">
                  <span className="text-green-700 dark:text-green-300 font-medium">
                    ✓ {card.valid.toLocaleString()} valid
                  </span>
                  {card.invalid > 0 && (
                    <span className="text-red-600 dark:text-red-400 font-medium">
                      ✗ {card.invalid.toLocaleString()} invalid
                    </span>
                  )}
                </div>
                {card.invalid > 0 && (
                  <div className="mt-2 w-full bg-gray-200 dark:bg-gray-600 rounded-full h-1.5">
                    <div
                      className="bg-red-500 h-1.5 rounded-full"
                      style={{ width: `${Math.min((card.invalid / (card.valid + card.invalid)) * 100, 100)}%` }}
                    />
                  </div>
                )}
                {card.extra && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Range: {card.extra}
                  </p>
                )}
              </>
            ) : (
              <p className="text-xs text-gray-400 dark:text-gray-500">No columns mapped</p>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
