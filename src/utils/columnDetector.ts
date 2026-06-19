import type { ColumnType } from '../types'

const HEADER_PATTERNS: [RegExp, ColumnType][] = [
  [/phone|mobile|contact|tel|phone_number|mobile_number|phone_no/i, 'phone'],
  [/date|time|created|updated|timestamp|datetime/i, 'date'],
  [/email|e-?mail|e-?mail_address|email_id/i, 'email'],
  [/price|amount|qty|quantity|total|cost|fee|budget|salary|revenue|tax|discount|charge|unit/i, 'numeric'],
  [/payment|method|mode|status|country|city|state|region|category|type|gender|currency/i, 'categorical'],
]

export function detectColumnMapping(
  headers: string[],
  previewRows: Record<string, string>[],
): Record<string, ColumnType> {
  const mapping: Record<string, ColumnType> = {}

  for (const header of headers) {
    const sampleValues = previewRows.map(r => r[header] ?? '')
    mapping[header] = inferType(header, sampleValues)
  }

  return mapping
}

function inferType(header: string, sampleValues: string[]): ColumnType {
  for (const [pattern, type] of HEADER_PATTERNS) {
    if (pattern.test(header)) return type
  }

  const nonEmpty = sampleValues.filter(v => v && v.trim().length > 0)
  if (nonEmpty.length === 0) return 'categorical'

  const numericCount = nonEmpty.filter(v => {
    const cleaned = v.trim().replace(/[,$€£¥\s]/g, '')
    return cleaned.length > 0 && !isNaN(parseFloat(cleaned))
  }).length

  if (numericCount / nonEmpty.length > 0.7) return 'numeric'

  return 'categorical'
}
