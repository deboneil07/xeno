import type { ColumnType, CountryRule, ValidationConfig, CellError } from '../types'
import { validatePhone } from './phone'
import { validateDate } from './date'

function isNonEmpty(value: string): boolean {
  return value.trim().length > 0
}

function validateCell(
  value: string,
  type: ColumnType,
  countryRules: CountryRule[],
  dateFormats: string[],
  countryCode?: string,
): string | null {
  if (!isNonEmpty(value)) {
    if (type === 'categorical' || type === 'ignore') return null
    return 'Missing required value'
  }

  const trimmed = value.trim()

  switch (type) {
    case 'phone': {
      const rule = countryRules.find(r => r.code === countryCode)
      if (rule && !validatePhone(trimmed, rule.pattern)) {
        return `Invalid phone format for ${rule.code}`
      }
      return null
    }
    case 'date':
      if (!validateDate(trimmed, dateFormats)) {
        return `Invalid date format`
      }
      return null
    case 'email': {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(trimmed)) return 'Invalid email format'
      return null
    }
    case 'numeric': {
      const cleaned = trimmed.replace(/[,$€£¥\s]/g, '')
      if (isNaN(parseFloat(cleaned)) || cleaned.length === 0) return 'Invalid numeric value'
      return null
    }
    case 'categorical':
    case 'ignore':
      return null
    default:
      return null
  }
}

export function validateRows(
  rows: Record<string, string>[],
  columnMapping: Record<string, ColumnType>,
  config: ValidationConfig,
  countryColumn?: string,
): { validRows: Record<string, string>[]; invalidRows: Record<string, string>[]; errors: CellError[] } {
  const validRows: Record<string, string>[] = []
  const invalidRows: Record<string, string>[] = []
  const errors: CellError[] = []

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i]
    let rowValid = true
    const rowErrors: CellError[] = []

    for (const [col, type] of Object.entries(columnMapping)) {
      if (type === 'ignore') continue
      const value = row[col] ?? ''
      const countryCode = countryColumn ? row[countryColumn]?.trim().toUpperCase() : undefined
      const error = validateCell(value, type, config.countryRules, config.dateFormats, countryCode)
      if (error) {
        rowValid = false
        rowErrors.push({ row: i + 2, column: col, value: value.slice(0, 200), error })
      }
    }

    if (rowValid) {
      validRows.push(row)
    } else {
      invalidRows.push(row)
      errors.push(...rowErrors)
    }
  }

  return { validRows, invalidRows, errors }
}
