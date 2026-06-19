import type { ValidationConfig, CountryRule } from '../types'
import { DEFAULT_COUNTRY_RULES } from '../validation/phone'
import { DEFAULT_DATE_FORMATS } from '../validation/date'

interface ValidationConfigProps {
  config: ValidationConfig
  onChange: (config: ValidationConfig) => void
  headers: string[]
  countryColumn: string | undefined
  onCountryColumnChange: (col: string | undefined) => void
}

export default function ValidationConfigPanel({
  config,
  onChange,
  headers,
  countryColumn,
  onCountryColumnChange,
}: ValidationConfigProps) {
  const updateRule = (i: number, rule: CountryRule) => {
    const rules = [...config.countryRules]
    rules[i] = rule
    onChange({ ...config, countryRules: rules })
  }

  const addRule = () => {
    onChange({
      ...config,
      countryRules: [...config.countryRules, { code: '', label: '', pattern: '' }],
    })
  }

  const removeRule = (i: number) => {
    onChange({
      ...config,
      countryRules: config.countryRules.filter((_, idx) => idx !== i),
    })
  }

  return (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Date Formats</label>
        <div className="flex flex-wrap gap-2">
          {DEFAULT_DATE_FORMATS.map(fmt => (
            <label
              key={fmt}
              className={`px-3 py-1.5 rounded-lg border text-sm cursor-pointer transition-colors ${
                config.dateFormats.includes(fmt)
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                  : 'border-gray-200 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:border-gray-300 dark:hover:border-gray-500'
              }`}
            >
              <input
                type="checkbox"
                checked={config.dateFormats.includes(fmt)}
                onChange={e => {
                  const formats = e.target.checked
                    ? [...config.dateFormats, fmt]
                    : config.dateFormats.filter(f => f !== fmt)
                  onChange({ ...config, dateFormats: formats })
                }}
                className="hidden"
              />
              {fmt}
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Country Column</label>
        <select
          value={countryColumn ?? ''}
          onChange={e => onCountryColumnChange(e.target.value || undefined)}
          className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-700 dark:text-gray-200 focus:ring-2 focus:ring-blue-500 outline-none"
        >
          <option value="">— No country column —</option>
          {headers.map(h => (
            <option key={h} value={h}>
              {h}
            </option>
          ))}
        </select>
        <p className="text-xs text-gray-400 mt-1">
          If your CSV has a country column, select it here for country-specific phone validation
        </p>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Phone Validation Rules</label>
          <button
            onClick={addRule}
            className="text-sm text-blue-600 hover:text-blue-800 font-medium"
          >
            + Add rule
          </button>
        </div>
        <div className="space-y-2">
          {config.countryRules.map((rule, i) => (
            <div key={i} className="flex gap-2 items-center">
              <input
                placeholder="Code (SG)"
                value={rule.code}
                onChange={e => updateRule(i, { ...rule, code: e.target.value })}
                className="w-20 border border-gray-300 dark:border-gray-600 rounded-lg px-2.5 py-1.5 text-sm font-mono bg-white dark:bg-gray-700 dark:text-gray-200 focus:ring-2 focus:ring-blue-500 outline-none"
              />
              <input
                placeholder="Label"
                value={rule.label}
                onChange={e => updateRule(i, { ...rule, label: e.target.value })}
                className="flex-1 border border-gray-300 dark:border-gray-600 rounded-lg px-2.5 py-1.5 text-sm bg-white dark:bg-gray-700 dark:text-gray-200 focus:ring-2 focus:ring-blue-500 outline-none"
              />
              <input
                placeholder="Regex pattern"
                value={rule.pattern}
                onChange={e => updateRule(i, { ...rule, pattern: e.target.value })}
                className="flex-[2] border border-gray-300 dark:border-gray-600 rounded-lg px-2.5 py-1.5 text-sm font-mono bg-white dark:bg-gray-700 dark:text-gray-200 focus:ring-2 focus:ring-blue-500 outline-none"
              />
              <button
                onClick={() => removeRule(i)}
                className="text-red-400 hover:text-red-600 px-2 text-lg"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Max rows per file: <span className="font-mono">{(config.chunkSize ?? 10000).toLocaleString()}</span>
        </label>
        <input
          type="range"
          min={100}
          max={50000}
          step={100}
          value={config.chunkSize ?? 10000}
          onChange={e => onChange({ ...config, chunkSize: parseInt(e.target.value) })}
          className="w-full accent-blue-600"
        />
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
          Files larger than this will be split into chunks and downloaded as ZIP
        </p>
      </div>
    </div>
  )
}
