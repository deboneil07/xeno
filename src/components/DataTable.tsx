import { useMemo, useState, useCallback } from 'react'
import type { CellError } from '../types'

interface DataTableProps {
  rows: Record<string, string>[]
  errors: CellError[]
  showErrors: boolean
}

const PAGE_SIZES = [25, 50, 100]

export default function DataTable({ rows, errors, showErrors }: DataTableProps) {
  const [sortCol, setSortCol] = useState<string | null>(null)
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(50)

  const headers = useMemo(() => {
    if (rows.length === 0) return []
    return Object.keys(rows[0])
  }, [rows])

  const filtered = useMemo(() => {
    if (!search) return rows
    const q = search.toLowerCase()
    return rows.filter(row => Object.values(row).some(v => v.toLowerCase().includes(q)))
  }, [rows, search])

  const sorted = useMemo(() => {
    if (!sortCol) return filtered
    return [...filtered].sort((a, b) => {
      const va = (a[sortCol] ?? '').toLowerCase()
      const vb = (b[sortCol] ?? '').toLowerCase()
      if (va < vb) return sortDir === 'asc' ? -1 : 1
      if (va > vb) return sortDir === 'asc' ? 1 : -1
      return 0
    })
  }, [filtered, sortCol, sortDir])

  const totalPages = Math.ceil(sorted.length / pageSize)
  const safePage = Math.min(page, Math.max(totalPages - 1, 0))
  const pageRows = sorted.slice(safePage * pageSize, (safePage + 1) * pageSize)

  const handleSort = useCallback(
    (col: string) => {
      if (sortCol === col) {
        setSortDir(d => (d === 'asc' ? 'desc' : 'asc'))
      } else {
        setSortCol(col)
        setSortDir('asc')
      }
      setPage(0)
    },
    [sortCol],
  )

  const handleSearch = useCallback((val: string) => {
    setSearch(val)
    setPage(0)
  }, [])

  const handlePageSize = useCallback((size: number) => {
    setPageSize(size)
    setPage(0)
  }, [])

  const visiblePages = useMemo(() => {
    const total = totalPages
    const current = safePage
    const pages: (number | '...')[] = []

    if (total <= 7) {
      for (let i = 0; i < total; i++) pages.push(i)
      return pages
    }

    pages.push(0)

    if (current > 3) pages.push('...')

    const start = Math.max(1, current - 1)
    const end = Math.min(total - 2, current + 1)
    for (let i = start; i <= end; i++) pages.push(i)

    if (current < total - 4) pages.push('...')

    pages.push(total - 1)

    return pages
  }, [totalPages, safePage])

  if (rows.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-12 text-center">
        <p className="text-gray-400 dark:text-gray-500">No rows to display</p>
      </div>
    )
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
      <div className="p-3 border-b border-gray-200 dark:border-gray-700">
        <input
          type="text"
          placeholder="Search across all columns..."
          value={search}
          onChange={e => handleSearch(e.target.value)}
          className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-700 dark:text-gray-200 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 outline-none"
        />
      </div>

      <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-gray-50 dark:bg-gray-700">
            <tr>
              <th className="p-3 text-left font-medium text-gray-500 dark:text-gray-400 border-b dark:border-gray-600 text-xs uppercase tracking-wider w-14">
                #
              </th>
              {headers.map(h => (
                <th
                  key={h}
                  onClick={() => handleSort(h)}
                  className="p-3 text-left font-medium text-gray-500 dark:text-gray-400 border-b dark:border-gray-600 text-xs uppercase tracking-wider cursor-pointer hover:text-gray-700 dark:hover:text-gray-200 whitespace-nowrap select-none"
                >
                  {h}
                  {sortCol === h && <span className="ml-1">{sortDir === 'asc' ? '↑' : '↓'}</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageRows.map((row, i) => (
              <tr
                key={safePage * pageSize + i}
                className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/30"
              >
                <td className="p-3 text-gray-400 dark:text-gray-500 text-xs">
                  {safePage * pageSize + i + 1}
                </td>
                {headers.map(h => (
                  <td
                    key={h}
                    className="p-3 max-w-[200px] truncate text-gray-800 dark:text-gray-200"
                    title={row[h] ?? ''}
                  >
                    {row[h] ?? ''}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {sorted.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 p-3 border-t border-gray-200 dark:border-gray-700 text-sm">
          <div className="flex items-center gap-2">
            <span className="text-gray-500 dark:text-gray-400 text-xs">
              {sorted.length.toLocaleString()} rows
            </span>
            <span className="text-gray-300 dark:text-gray-600">|</span>
            <span className="text-gray-500 dark:text-gray-400 text-xs">
              Page {safePage + 1} of {totalPages}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage(p => Math.max(0, p - 1))}
              disabled={safePage === 0}
              className="px-2.5 py-1 rounded border border-gray-200 dark:border-gray-600 text-xs font-medium text-gray-600 dark:text-gray-400 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              ← Prev
            </button>

            {visiblePages.map((p, i) =>
              p === '...' ? (
                <span key={`e-${i}`} className="px-1.5 text-gray-400 dark:text-gray-500 text-xs">
                  ...
                </span>
              ) : (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`w-7 h-7 rounded text-xs font-medium transition-colors ${
                    p === safePage
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                >
                  {p + 1}
                </button>
              ),
            )}

            <button
              onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
              disabled={safePage >= totalPages - 1}
              className="px-2.5 py-1 rounded border border-gray-200 dark:border-gray-600 text-xs font-medium text-gray-600 dark:text-gray-400 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              Next →
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-xs text-gray-500 dark:text-gray-400">Show</span>
            <select
              value={pageSize}
              onChange={e => handlePageSize(Number(e.target.value))}
              className="border border-gray-300 dark:border-gray-600 rounded px-2 py-1 text-xs bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 outline-none"
            >
              {PAGE_SIZES.map(s => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <span className="text-xs text-gray-500 dark:text-gray-400">per page</span>
          </div>
        </div>
      )}
    </div>
  )
}
