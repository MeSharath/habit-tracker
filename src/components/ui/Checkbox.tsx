'use client'

interface CheckboxProps {
  checked: boolean
  onChange: (checked: boolean) => void
  label?: string
  description?: string
  disabled?: boolean
}

export function Checkbox({ checked, onChange, label, description, disabled = false }: CheckboxProps) {
  return (
    <button
      type="button"
      onClick={() => !disabled && onChange(!checked)}
      disabled={disabled}
      className={`flex items-center gap-3 w-full p-2 rounded-lg transition-colors text-left ${
        checked
          ? 'bg-green-100 dark:bg-green-900/30'
          : 'hover:bg-gray-100 dark:hover:bg-gray-800'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
    >
      <div
        className={`w-11 h-11 min-w-[44px] min-h-[44px] rounded-lg flex items-center justify-center border-2 transition-colors ${
          checked
            ? 'bg-green-500 border-green-500 text-white'
            : 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-transparent'
        }`}
      >
        <svg
          className="w-6 h-6"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={3}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      </div>
      {(label || description) && (
        <div className="flex-1 min-w-0">
          {label && (
            <span
              className={`block font-medium ${
                checked
                  ? 'text-green-700 dark:text-green-300 line-through'
                  : 'text-gray-900 dark:text-gray-100'
              }`}
            >
              {label}
            </span>
          )}
          {description && (
            <span
              className={`block text-sm ${
                checked ? 'text-green-600 dark:text-green-400' : 'text-gray-500 dark:text-gray-400'
              }`}
            >
              {description}
            </span>
          )}
        </div>
      )}
    </button>
  )
}
