export const DEFAULT_DATE_FORMATS = [
  'DD/MM/YYYY',
  'MM/DD/YYYY',
  'YYYY-MM-DD',
  'DD-MM-YYYY',
  'MM-DD-YYYY',
  'YYYY/MM/DD',
  'DD.MM.YYYY',
  'YYYY.MM.DD',
]

export function validateDate(value: string, formats: string[]): boolean {
  const trimmed = value.trim()
  for (const format of formats) {
    if (matchesFormat(trimmed, format)) return true
  }
  return false
}

function matchesFormat(value: string, format: string): boolean {
  const delim = format.includes('/') ? '/' : format.includes('-') ? '-' : format.includes('.') ? '.' : ''
  if (!delim) return false

  const parts = value.split(delim)
  const fmtParts = format.split(delim)
  if (parts.length !== 3 || fmtParts.length !== 3) return false

  const getRole = (f: string): 'day' | 'month' | 'year' | null => {
    const u = f.toUpperCase()
    if (u === 'DD') return 'day'
    if (u === 'MM') return 'month'
    if (u === 'YYYY') return 'year'
    return null
  }

  const dayIdx = fmtParts.findIndex(p => getRole(p) === 'day')
  const monthIdx = fmtParts.findIndex(p => getRole(p) === 'month')
  const yearIdx = fmtParts.findIndex(p => getRole(p) === 'year')
  if (dayIdx < 0 || monthIdx < 0 || yearIdx < 0) return false

  const day = parseInt(parts[dayIdx], 10)
  const month = parseInt(parts[monthIdx], 10)
  const year = parseInt(parts[yearIdx], 10)

  if (isNaN(day) || isNaN(month) || isNaN(year)) return false
  if (month < 1 || month > 12) return false
  if (day < 1 || day > 31) return false
  if (year < 1900 || year > 2100) return false
  if (day > new Date(year, month, 0).getDate()) return false

  return true
}
