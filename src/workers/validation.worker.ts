import { validateRows } from '../validation'

interface WorkerInput {
  chunkId: number
  rows: Record<string, string>[]
  columnMapping: Record<string, string>
  config: {
    countryRules: { code: string; label: string; pattern: string }[]
    dateFormats: string[]
  }
  countryColumn: string | undefined
}

interface WorkerColumnMapping {
  [key: string]: 'phone' | 'date' | 'email' | 'numeric' | 'categorical' | 'ignore'
}

interface WorkerOutput {
  chunkId: number
  validRows: Record<string, string>[]
  invalidRows: Record<string, string>[]
  errors: { row: number; column: string; value: string; error: string }[]
}

self.onmessage = (e: MessageEvent<WorkerInput>) => {
  const { chunkId, rows, columnMapping, config, countryColumn } = e.data
  const result = validateRows(rows, columnMapping as unknown as WorkerColumnMapping, config, countryColumn)
  const output: WorkerOutput = { chunkId, ...result }
  self.postMessage(output)
}
