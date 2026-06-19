import { useMemo } from 'react'
import type { ColumnProfile, ColumnType } from '../types'

interface DataProfileProps {
  rows: Record<string, string>[]
  columnMapping?: Record<string, ColumnType>
  title?: string
}

function computeProfile(
  rows: Record<string, string>[],
  mapping: Record<string, ColumnType>,
): ColumnProfile[] {
  if (rows.length === 0) return []
  const headers = Object.keys(rows[0])

  return headers.map(name => {
    const type = mapping[name] ?? 'categorical'
    const values = rows.map(r => r[name] ?? '')
    const nonNull = values.filter(v => v.trim().length > 0)
    const nullCount = values.length - nonNull.length
    const uniqueSet = new Set(nonNull.map(v => v.trim()))
    const uniqueCount = uniqueSet.size
    const sampleValues = [...uniqueSet].slice(0, 5)

    const profile: ColumnProfile = {
      name,
      detectedType: type,
      total: rows.length,
      nonNull: nonNull.length,
      nullCount,
      nullPercent: rows.length > 0 ? Math.round((nullCount / rows.length) * 100) : 0,
      uniqueCount,
      sampleValues,
    }

    if (type === 'numeric') {
      const nums = nonNull
        .map(v => parseFloat(v.trim().replace(/[,$€£¥\s]/g, '')))
        .filter(v => !isNaN(v))
      if (nums.length > 0) {
        profile.numeric = {
          min: Math.min(...nums),
          max: Math.max(...nums),
          mean: Math.round((nums.reduce((a, b) => a + b, 0) / nums.length) * 100) / 100,
        }
      }
    }

    if (type === 'date') {
      const dates = nonNull.map(v => v.trim()).filter(Boolean)
      if (dates.length > 0) {
        profile.dateRange = {
          min: dates.reduce((a, b) => (a < b ? a : b)),
          max: dates.reduce((a, b) => (a > b ? a : b)),
        }
      }
    }

    if (type === 'categorical' || type === 'phone' || type === 'email') {
      const counts: Record<string, number> = {}
      for (const v of nonNull) {
        const key = v.trim() || '(empty)'
        counts[key] = (counts[key] ?? 0) + 1
      }
      profile.topValues = Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([value, count]) => ({ value, count }))
    }

    return profile
  })
}

export default function DataProfile({ rows, columnMapping = {}, title }: DataProfileProps) {
  const profiles = useMemo(
    () => computeProfile(rows, columnMapping),
    [rows, columnMapping],
  )

  if (profiles.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-10 text-center">
        <p className="text-gray-400 dark:text-gray-500">No data to profile</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {title && (
        <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200">{title}</h2>
      )}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
              <th className="p-3 text-left font-medium text-gray-600 dark:text-gray-300">Column</th>
              <th className="p-3 text-left font-medium text-gray-600 dark:text-gray-300">Type</th>
              <th className="p-3 text-right font-medium text-gray-600 dark:text-gray-300">Rows</th>
              <th className="p-3 text-right font-medium text-gray-600 dark:text-gray-300">Null</th>
              <th className="p-3 text-right font-medium text-gray-600 dark:text-gray-300">Unique</th>
              <th className="p-3 text-left font-medium text-gray-600 dark:text-gray-300">Samples</th>
            </tr>
          </thead>
          <tbody>
            {profiles.map(p => (
              <tr key={p.name} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/30">
                <td className="p-3 font-mono text-gray-800 dark:text-gray-200">{p.name}</td>
                <td className="p-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    p.detectedType === 'phone' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300' :
                    p.detectedType === 'date' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300' :
                    p.detectedType === 'email' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300' :
                    p.detectedType === 'numeric' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300' :
                    'bg-gray-100 text-gray-600 dark:bg-gray-600 dark:text-gray-300'
                  }`}>{p.detectedType}</span>
                </td>
                <td className="p-3 text-right text-gray-800 dark:text-gray-200">{p.total.toLocaleString()}</td>
                <td className="p-3 text-right">
                  <span className={p.nullPercent > 10 ? 'text-red-600 dark:text-red-400 font-medium' : 'text-gray-600 dark:text-gray-400'}>
                    {p.nullPercent}%
                  </span>
                </td>
                <td className="p-3 text-right text-gray-800 dark:text-gray-200">{p.uniqueCount.toLocaleString()}</td>
                <td className="p-3 text-gray-500 dark:text-gray-400 font-mono text-xs max-w-[200px] truncate">
                  {p.sampleValues.join(', ') || '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
