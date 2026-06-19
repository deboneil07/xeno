import type { ColumnType } from '../types'

interface ColumnMapperProps {
  headers: string[]
  mapping: Record<string, ColumnType>
  onChange: (mapping: Record<string, ColumnType>) => void
}

const OPTIONS: { value: ColumnType; label: string; badge: string }[] = [
  { value: 'phone', label: 'Phone', badge: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300' },
  { value: 'date', label: 'Date', badge: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300' },
  { value: 'email', label: 'Email', badge: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300' },
  { value: 'numeric', label: 'Numeric', badge: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300' },
  { value: 'categorical', label: 'Category', badge: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300' },
  { value: 'ignore', label: 'Ignore', badge: 'bg-gray-100 text-gray-400 dark:bg-gray-700 dark:text-gray-500' },
]

export default function ColumnMapper({ headers, mapping, onChange }: ColumnMapperProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
            <th className="text-left p-3 font-medium text-gray-600 dark:text-gray-300">Column</th>
            <th className="text-left p-3 font-medium text-gray-600 dark:text-gray-300">Detected Type</th>
            <th className="text-left p-3 font-medium text-gray-600 dark:text-gray-300">Override</th>
          </tr>
        </thead>
        <tbody>
          {headers.map(col => (
            <tr key={col} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/30">
              <td className="p-3 font-mono text-sm text-gray-800 dark:text-gray-200">{col}</td>
              <td className="p-3">
                <span
                  className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    OPTIONS.find(o => o.value === mapping[col])?.badge ?? 'bg-gray-100 text-gray-500'
                  }`}
                >
                  {mapping[col] ?? 'unknown'}
                </span>
              </td>
              <td className="p-3">
                <select
                  value={mapping[col] ?? 'categorical'}
                  onChange={e => onChange({ ...mapping, [col]: e.target.value as ColumnType })}
                  className="border border-gray-300 dark:border-gray-600 rounded-lg px-2.5 py-1.5 text-sm bg-white dark:bg-gray-700 dark:text-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                >
                  {OPTIONS.map(opt => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
