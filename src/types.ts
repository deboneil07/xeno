export type ColumnType = 'phone' | 'date' | 'email' | 'numeric' | 'categorical' | 'ignore'

export interface CountryRule {
  code: string
  label: string
  pattern: string
}

export interface ValidationConfig {
  countryRules: CountryRule[]
  dateFormats: string[]
  chunkSize?: number
}

export interface CellError {
  row: number
  column: string
  value: string
  error: string
}

export interface ValidationResult {
  totalRows: number
  validRowCount: number
  invalidRowCount: number
  errors: CellError[]
  validData: Record<string, string>[]
  invalidData: Record<string, string>[]
  columnMapping: Record<string, ColumnType>
}

export interface ColumnProfile {
  name: string
  detectedType: ColumnType
  total: number
  nonNull: number
  nullCount: number
  nullPercent: number
  uniqueCount: number
  sampleValues: string[]
  numeric?: { min: number; max: number; mean: number }
  dateRange?: { min: string; max: string }
  topValues?: { value: string; count: number }[]
}

export type Step = 'upload' | 'profile' | 'configure' | 'processing' | 'results'