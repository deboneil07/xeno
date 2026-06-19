import ValidationStepper from './components/ValidationStepper'
import DarkModeToggle from './components/DarkModeToggle'
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts'

export default function App() {
  const { HelpOverlay } = useKeyboardShortcuts([
    { key: 'u', label: 'Go to Upload', action: () => {} },
  ])

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4 transition-colors">
      <div className="max-w-5xl mx-auto mb-4 flex justify-end gap-2">
        <DarkModeToggle />
      </div>
      <ValidationStepper />
      {HelpOverlay}
    </div>
  )
}
