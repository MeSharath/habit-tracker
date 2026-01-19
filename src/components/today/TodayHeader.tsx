interface TodayHeaderProps {
  phaseName: string
  week: number
  dayOfWeek: number
  dayType: string
  isDeload: boolean
}

const dayNames = ['', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function formatDayType(dayType: string): string {
  return dayType
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

export function TodayHeader({ phaseName, week, dayOfWeek, dayType, isDeload }: TodayHeaderProps) {
  const today = new Date()
  const dateStr = today.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  })

  return (
    <div className="card">
      <div className="flex justify-between items-start mb-2">
        <div>
          <p className="text-sm text-gray-500 dark:text-gray-400">{dateStr}</p>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Today's Quest
          </h1>
        </div>
        {isDeload && (
          <span className="px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-medium rounded">
            Deload
          </span>
        )}
      </div>

      <div className="flex flex-wrap gap-2 text-sm">
        <span className="px-2 py-1 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 rounded">
          {phaseName}
        </span>
        <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded">
          Week {week}
        </span>
        <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded">
          Day {dayOfWeek} ({dayNames[dayOfWeek]})
        </span>
      </div>

      <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
        <p className="text-gray-600 dark:text-gray-400 font-medium">
          {formatDayType(dayType)}
        </p>
      </div>
    </div>
  )
}
