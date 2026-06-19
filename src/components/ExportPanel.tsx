import { useState } from 'react'
import { saveAs } from 'file-saver'
import type { ValidationConfig, CellError } from '../types'
import { downloadChunkedCSV } from '../utils/downloader'

interface ExportPanelProps {
  validData: Record<string, string>[]
  invalidData: Record<string, string>[]
  errors: CellError[]
  config: ValidationConfig
  fileName: string
}

export default function ExportPanel({ validData, invalidData, errors, config, fileName }: ExportPanelProps) {
  const [busy, setBusy] = useState<string | null>(null)
  const [chunkSize, setChunkSize] = useState(config.chunkSize ?? 10000)

  const baseName = fileName.replace(/\.csv$/i, '')

  const handleDownload = async (rows: Record<string, string>[], label: string) => {
    setBusy(label)
    try {
      await downloadChunkedCSV(rows, `${baseName}_${label}.csv`, chunkSize)
    } finally {
      setBusy(null)
    }
  }

  const handleErrorReport = () => {
    setBusy('errors')
    try {
      const lines = [
        'row,column,value,error',
        ...errors.map(e => {
          const col = `"${e.column.replace(/"/g, '""')}"`
          const val = `"${e.value.replace(/"/g, '""')}"`
          const err = `"${e.error.replace(/"/g, '""')}"`
          return `${e.row},${col},${val},${err}`
        }),
      ]
      const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
      saveAs(blob, `${baseName}_error_report.csv`)
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 max-w-lg mx-auto">
      <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4">Download Results</h3>

      <div className="space-y-3">
        <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-100 dark:border-green-800">
          <div>
            <p className="font-semibold text-green-800 dark:text-green-300">Cleaned Data</p>
            <p className="text-sm text-green-600 dark:text-green-400">{validData.length.toLocaleString()} valid rows</p>
          </div>
          <button
            onClick={() => handleDownload(validData, 'valid')}
            disabled={busy !== null || validData.length === 0}
            className="px-5 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 font-medium text-sm transition-colors"
          >
            {busy === 'valid' ? '…' : 'Download'}
          </button>
        </div>

        <div className="flex items-center justify-between p-4 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-100 dark:border-red-800">
          <div>
            <p className="font-semibold text-red-800 dark:text-red-300">Invalid Data</p>
            <p className="text-sm text-red-600 dark:text-red-400">{invalidData.length.toLocaleString()} rows</p>
          </div>
          <button
            onClick={() => handleDownload(invalidData, 'invalid')}
            disabled={busy !== null || invalidData.length === 0}
            className="px-5 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 font-medium text-sm transition-colors"
          >
            {busy === 'invalid' ? '…' : 'Download'}
          </button>
        </div>

        <div className="flex items-center justify-between p-4 bg-purple-50 dark:bg-purple-900/20 rounded-xl border border-purple-100 dark:border-purple-800">
          <div>
            <p className="font-semibold text-purple-800 dark:text-purple-300">Error Report</p>
            <p className="text-sm text-purple-600 dark:text-purple-400">{errors.length.toLocaleString()} errors</p>
          </div>
          <button
            onClick={handleErrorReport}
            disabled={busy !== null || errors.length === 0}
            className="px-5 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 font-medium text-sm transition-colors"
          >
            {busy === 'errors' ? '…' : 'Download'}
          </button>
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Rows per file: <span className="font-mono font-bold">{chunkSize.toLocaleString()}</span>
        </label>
        <input
          type="range"
          min={100}
          max={50000}
          step={100}
          value={chunkSize}
          onChange={e => setChunkSize(parseInt(e.target.value))}
          className="w-full accent-blue-600"
        />
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
          {validData.length > chunkSize
            ? `Will be split into ${Math.ceil(validData.length / chunkSize)} files and zipped`
            : 'Small enough to download as a single CSV'}
        </p>
      </div>
    </div>
  )
}
