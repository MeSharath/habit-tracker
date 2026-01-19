import { ResolvedStretch } from '@/lib/program/types'

interface StretchBlockProps {
  stretch: ResolvedStretch
}

export function StretchBlock({ stretch }: StretchBlockProps) {
  return (
    <div className="card bg-green-50 dark:bg-green-900/20">
      <div className="flex justify-between items-center mb-3">
        <h3 className="font-semibold text-green-700 dark:text-green-400">
          Mobility / Stretch
        </h3>
        <span className="text-sm text-green-600 dark:text-green-500">
          {stretch.durationMin[0]}-{stretch.durationMin[1]} min
        </span>
      </div>

      <ul className="space-y-2">
        {stretch.exercises.map((exercise, index) => (
          <li key={index} className="flex justify-between items-center text-sm">
            <span className="text-gray-700 dark:text-gray-300">{exercise.name}</span>
            <span className="text-gray-500 dark:text-gray-400">
              {exercise.reps && `${exercise.reps} reps`}
              {exercise.timeEachSec && `${exercise.timeEachSec}s each side`}
              {exercise.timeSec && `${exercise.timeSec}s`}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
