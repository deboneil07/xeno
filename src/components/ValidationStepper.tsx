import { useState, useCallback, useRef, useEffect } from 'react'
import Papa, { ParseResult } from 'papaparse'
import type { ColumnType, ValidationConfig, ValidationResult, Step } from '../types'
import { DEFAULT_COUNTRY_RULES } from '../validation/phone'
import { DEFAULT_DATE_FORMATS } from '../validation/date'
import { detectColumnMapping } from '../utils/columnDetector'
import FileUpload from './FileUpload'
import DataProfile from './DataProfile'
import ColumnMapper from './ColumnMapper'
import ValidationConfigPanel from './ValidationConfig'
import ResultsDashboard from './ResultsDashboard'

const DEFAULT_CONFIG: ValidationConfig = {
  countryRules: DEFAULT_COUNTRY_RULES,
  dateFormats: [...DEFAULT_DATE_FORMATS],
  chunkSize: 10000,
}

const STEPS: { key: Step; label: string }[] = [
  { key: 'upload', label: 'Upload' },
  { key: 'profile', label: 'Profile' },
  { key: 'configure', label: 'Configure' },
  { key: 'processing', label: 'Process' },
  { key: 'results', label: 'Results' },
]

function isComplete(s: Step, current: Step): boolean {
  const order: Step[] = ['upload', 'profile', 'configure', 'processing', 'results']
  return order.indexOf(s) < order.indexOf(current)
}

export default function ValidationStepper() {
  const [step, setStep] = useState<Step>('upload')
  const [parsing, setParsing] = useState(false)
  const [headers, setHeaders] = useState<string[]>([])
  const [allRows, setAllRows] = useState<Record<string, string>[]>([])
  const [columnMapping, setColumnMapping] = useState<Record<string, ColumnType>>({})
  const [config, setConfig] = useState<ValidationConfig>(DEFAULT_CONFIG)
  const [countryColumn, setCountryColumn] = useState<string | undefined>()
  const [result, setResult] = useState<ValidationResult | null>(null)
  const [progress, setProgress] = useState(0)
  const [fileName, setFileName] = useState('')
  const workerRef = useRef<Worker | null>(null)

  useEffect(() => {
    return () => workerRef.current?.terminate()
  }, [])

  const handleFileLoaded = useCallback((file: File) => {
    setFileName(file.name)
    setParsing(true)

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results: ParseResult<Record<string, string>>) => {
        const hdrs = results.meta.fields ?? []
        const rows = results.data
        setHeaders(hdrs)
        setAllRows(rows)
        setColumnMapping(detectColumnMapping(hdrs, rows.slice(0, 10)))
        setParsing(false)
        setStep('profile')
      },
      error: () => {
        alert('Failed to parse CSV file')
        setParsing(false)
      },
    })
  }, [])

  const handleValidate = useCallback(() => {
    if (allRows.length === 0) return
    setStep('processing')
    setProgress(0)

    const worker = new Worker(
      new URL('../workers/validation.worker.ts', import.meta.url),
      { type: 'module' },
    )
    workerRef.current = worker

    const CHUNK_SIZE = 5000
    const totalChunks = Math.ceil(allRows.length / CHUNK_SIZE)
    let processed = 0
    const accValid: Record<string, string>[] = []
    const accInvalid: Record<string, string>[] = []
    const accErrors: ValidationResult['errors'] = []

    worker.onmessage = (e: MessageEvent) => {
      accValid.push(...e.data.validRows)
      accInvalid.push(...e.data.invalidRows)
      accErrors.push(...e.data.errors)
      processed++
      setProgress(Math.round((processed / totalChunks) * 100))

      if (processed === totalChunks) {
        worker.terminate()
        workerRef.current = null
        setResult({
          totalRows: allRows.length,
          validRowCount: accValid.length,
          invalidRowCount: accInvalid.length,
          errors: accErrors,
          validData: accValid,
          invalidData: accInvalid,
          columnMapping,
        })
        setStep('results')
      }
    }

    worker.onerror = () => {
      alert('Validation worker encountered an error')
      setStep('configure')
    }

    for (let i = 0; i < allRows.length; i += CHUNK_SIZE) {
      worker.postMessage({
        chunkId: Math.floor(i / CHUNK_SIZE),
        rows: allRows.slice(i, i + CHUNK_SIZE),
        columnMapping,
        config: {
          countryRules: config.countryRules,
          dateFormats: config.dateFormats,
        },
        countryColumn,
      })
    }
  }, [allRows, columnMapping, config, countryColumn])

  const handleReset = useCallback(() => {
    workerRef.current?.terminate()
    setStep('upload')
    setParsing(false)
    setHeaders([])
    setAllRows([])
    setColumnMapping({})
    setConfig(DEFAULT_CONFIG)
    setCountryColumn(undefined)
    setResult(null)
    setProgress(0)
    setFileName('')
  }, [])

  return (
    <div className="max-w-5xl mx-auto">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">CSV Data Validator</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-2">
          Upload, validate, and export clean transaction data
        </p>
      </div>

      {/* Step indicator */}
      <div className="flex justify-center gap-3 mb-10">
        {STEPS.map((s, i) => {
          const complete = isComplete(s.key, step)
          const active = step === s.key
          return (
            <div key={s.key} className="flex items-center gap-2">
              <span
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium border-2 transition-colors ${
                  complete
                    ? 'bg-green-500 border-green-500 text-white'
                    : active
                      ? 'border-blue-600 dark:border-blue-400 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                      : 'border-gray-300 dark:border-gray-600 text-gray-400 dark:text-gray-500'
                }`}
              >
                {complete ? '✓' : i + 1}
              </span>
              <span
                className={`text-sm ${
                  active
                    ? 'text-blue-600 dark:text-blue-400 font-medium'
                    : complete
                      ? 'text-green-600 dark:text-green-400'
                      : 'text-gray-400 dark:text-gray-500'
                }`}
              >
                {s.label}
              </span>
              {i < STEPS.length - 1 && <span className="text-gray-300 dark:text-gray-600 mx-1">—</span>}
            </div>
          )
        })}
      </div>

      {step === 'upload' && (
        <div className="max-w-2xl mx-auto">
          {parsing ? (
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-16 text-center">
              <div className="w-10 h-10 border-4 border-blue-200 dark:border-blue-800 border-t-blue-600 dark:border-t-blue-400 rounded-full animate-spin mx-auto mb-4" />
              <p className="text-gray-600 dark:text-gray-400">Parsing CSV file...</p>
            </div>
          ) : (
            <FileUpload onFileLoaded={handleFileLoaded} />
          )}
        </div>
      )}

      {step === 'profile' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-1">Data Profile</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
              Overview of your dataset before validation. Shows column types, completeness, sample values, and basic statistics.
            </p>
            <DataProfile rows={allRows} columnMapping={columnMapping} />
          </div>

          <div className="flex gap-3 justify-center">
            <button
              onClick={handleReset}
              className="px-5 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 font-medium transition-colors"
            >
              ← Back
            </button>
            <button
              onClick={() => setStep('configure')}
              className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors"
            >
              Next: Configure Validation →
            </button>
          </div>
        </div>
      )}

      {step === 'configure' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-1">Column Mapping</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
              Review how each column was auto-detected. Adjust if needed before validation.
            </p>
            <ColumnMapper headers={headers} mapping={columnMapping} onChange={setColumnMapping} />
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4">Validation Settings</h2>
            <ValidationConfigPanel
              config={config}
              onChange={setConfig}
              headers={headers}
              countryColumn={countryColumn}
              onCountryColumnChange={setCountryColumn}
            />
          </div>

          <div className="flex gap-3 justify-center">
            <button
              onClick={() => setStep('profile')}
              className="px-5 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 font-medium transition-colors"
            >
              ← Back
            </button>
            <button
              onClick={handleValidate}
              className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors"
            >
              Validate {allRows.length.toLocaleString()} Rows
            </button>
          </div>
        </div>
      )}

      {step === 'processing' && (
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-16 text-center max-w-lg mx-auto">
          <div className="w-12 h-12 border-4 border-blue-200 dark:border-blue-800 border-t-blue-600 dark:border-t-blue-400 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-lg font-medium text-gray-700 dark:text-gray-300">Validating data...</p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{progress}% complete</p>
          <div className="mt-6 w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
            <div
              className="bg-blue-600 h-2.5 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {step === 'results' && result && (
        <ResultsDashboard
          result={result}
          config={config}
          fileName={fileName}
          onReset={handleReset}
        />
      )}
    </div>
  )
}
