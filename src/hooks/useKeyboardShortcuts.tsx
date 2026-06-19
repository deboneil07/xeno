import { useEffect, useCallback, useState } from 'react'

interface Shortcut {
  key: string
  label: string
  action: () => void
}

export function useKeyboardShortcuts(shortcuts: Shortcut[]) {
  const [showHelp, setShowHelp] = useState(false)

  const getAction = useCallback(
    (key: string) => shortcuts.find(s => s.key === key)?.action,
    [shortcuts],
  )

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return

      if (e.key === '?' && !e.metaKey && !e.ctrlKey) {
        e.preventDefault()
        setShowHelp(h => !h)
        return
      }

      const action = getAction(e.key.toLowerCase())
      if (action) {
        e.preventDefault()
        action()
      }
    }

    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [getAction])

  const HelpOverlay = showHelp ? (
    <div
      className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center"
      onClick={() => setShowHelp(false)}
    >
      <div
        className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-xl max-w-sm w-full mx-4"
        onClick={e => e.stopPropagation()}
      >
        <h3 className="font-semibold text-gray-800 dark:text-gray-200 mb-3">Keyboard Shortcuts</h3>
        <div className="space-y-2 text-sm">
          {shortcuts.map(s => (
            <div key={s.key} className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">{s.label}</span>
              <kbd className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-xs font-mono text-gray-600 dark:text-gray-300">
                {s.key === ' ' ? 'Space' : s.key}
              </kbd>
            </div>
          ))}
          <div className="border-t border-gray-200 dark:border-gray-700 pt-2 mt-2 flex justify-between">
            <span className="text-gray-600 dark:text-gray-400">Toggle shortcuts</span>
            <kbd className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-xs font-mono text-gray-600 dark:text-gray-300">?</kbd>
          </div>
        </div>
        <button
          onClick={() => setShowHelp(false)}
          className="mt-4 w-full py-2 bg-gray-100 dark:bg-gray-700 rounded-lg text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
        >
          Close
        </button>
      </div>
    </div>
  ) : null

  return { HelpOverlay, setShowHelp }
}
