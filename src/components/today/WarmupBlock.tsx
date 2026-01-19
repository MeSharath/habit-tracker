import { ResolvedWarmup } from '@/lib/program/types'

interface WarmupBlockProps {
  warmup: ResolvedWarmup
}

export function WarmupBlock({ warmup }: WarmupBlockProps) {
  return (
    <div className="card">
      <div className="flex justify-between items-center mb-3">
        <h3 className="font-semibold text-gray-700 dark:text-gray-300">
          Warm-up
        </h3>
        <span className="text-sm text-gray-500">
          {warmup.durationMin[0]}-{warmup.durationMin[1]} min
        </span>
      </div>

      <ul className="space-y-2">
        {warmup.exercises.map((exercise, index) => (
          <li key={index} className="flex justify-between items-center text-sm">
            <span className="text-gray-700 dark:text-gray-300">{exercise.name}</span>
            <span className="text-gray-500 dark:text-gray-400">
              {exercise.reps && `${exercise.reps} reps`}
              {exercise.timeEachSec && `${exercise.timeEachSec}s each`}
              {exercise.timeSec && `${exercise.timeSec}s`}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
