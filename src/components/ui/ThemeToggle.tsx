'use client'

import { useTheme } from '@/hooks/useTheme'

export function ThemeToggle() {
  const { theme, cycleTheme, mounted } = useTheme()

  // Avoid hydration mismatch
  if (!mounted) {
    return (
      <button
        className="w-9 h-9 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center"
        aria-label="Toggle theme"
      >
        <span className="w-5 h-5" />
      </button>
    )
  }

  const icons: Record<string, string> = {
    light: '☀️',
    dark: '🌙',
    system: '💻',
  }

  const labels: Record<string, string> = {
    light: 'Light mode',
    dark: 'Dark mode',
    system: 'System theme',
  }

  return (
    <button
      onClick={cycleTheme}
      className="w-9 h-9 rounded-full bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 flex items-center justify-center transition-colors"
      aria-label={labels[theme]}
      title={labels[theme]}
    >
      <span className="text-lg">{icons[theme]}</span>
    </button>
  )
}
