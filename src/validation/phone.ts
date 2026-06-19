import type { CountryRule } from '../types'

export const DEFAULT_COUNTRY_RULES: CountryRule[] = [
  { code: 'SG', label: 'Singapore (8 digits)', pattern: '^[689]\\d{7}$' },
  { code: 'IN', label: 'India (10 digits)', pattern: '^[6-9]\\d{9}$' },
]

export function validatePhone(value: string, pattern: string): boolean {
  const cleaned = value.replace(/[\s\-\(\)\+\.]/g, '')
  return new RegExp(pattern).test(cleaned)
}
