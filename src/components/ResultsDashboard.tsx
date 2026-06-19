import { useState } from 'react'
import type { ValidationResult, ValidationConfig } from '../types'
import DataTable from './DataTable'
import DataQualityDashboard from './DataQualityDashboard'
import DataProfile from './DataProfile'
import ExportPanel from './ExportPanel'

interface ResultsDashboardProps {
  result: ValidationResult
  config: ValidationConfig
  fileName: string
  onReset: () => void
}

type Tab = 'overview' | 'profile' | 'data' | 'export'

export default function ResultsDashboard({ result, config, fileName, onReset }: ResultsDashboardProps) {
  const [tab, setTab] = useState<Tab>('overview')
  const [viewMode, setViewMode] = useState<'valid' | 'invalid'>('valid')

  return (
    <div className="space-y-6">
      <div className="flex border-b border-gray-200 dark:border-gray-700 gap-1">
        {([
          { key: 'overview', label: '📊 Overview' },
          { key: 'profile', label: '📈 Profile' },
          { key: 'data', label: '📋 Data' },
          { key: 'export', label: '⬇ Export' },
        ] as const).map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-5 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors ${
              tab === t.key
                ? 'border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-400'
                : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && <DataQualityDashboard result={result} />}

      {tab === 'profile' && (
        <DataProfile
          rows={result.validData}
          columnMapping={result.columnMapping}
          title="Cleaned Data Profile"
        />
      )}

      {tab === 'data' && (
        <div>
          <div className="flex gap-2 mb-4">
            <button
              onClick={() => setViewMode('valid')}
              className={`px-4 py-1.5 text-sm rounded-lg font-medium transition-colors ${
                viewMode === 'valid'
                  ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              Valid ({result.validRowCount.toLocaleString()})
            </button>
            <button
              onClick={() => setViewMode('invalid')}
              className={`px-4 py-1.5 text-sm rounded-lg font-medium transition-colors ${
                viewMode === 'invalid'
                  ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              Invalid ({result.invalidRowCount.toLocaleString()})
            </button>
          </div>
          <DataTable
            rows={viewMode === 'valid' ? result.validData : result.invalidData}
            errors={result.errors}
            showErrors={viewMode === 'invalid'}
          />
        </div>
      )}

      {tab === 'export' && (
        <ExportPanel
          validData={result.validData}
          invalidData={result.invalidData}
          errors={result.errors}
          config={config}
          fileName={fileName}
        />
      )}

      <div className="text-center pt-4">
        <button
          onClick={onReset}
          className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium"
        >
          ← Process another file
        </button>
      </div>
    </div>
  )
}
