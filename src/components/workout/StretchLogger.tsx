'use client'

import { useState } from 'react'
import { ResolvedStretch } from '@/lib/program/types'
import { Checkbox } from '../ui/Checkbox'

interface StretchLoggerProps {
  stretch: ResolvedStretch
  onComplete: (completedIds: string[]) => void
  onCancel: () => void
  submitting?: boolean
}

export function StretchLogger({ stretch, onComplete, onCancel, submitting = false }: StretchLoggerProps) {
  const [completed, setCompleted] = useState<Set<string>>(new Set())

  const toggleExercise = (id: string) => {
    setCompleted((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const handleComplete = () => {
    onComplete(Array.from(completed))
  }

  const formatDuration = (exercise: ResolvedStretch['exercises'][0]) => {
    if (exercise.reps) return `${exercise.reps} reps`
    if (exercise.timeEachSec) return `${exercise.timeEachSec}s each side`
    if (exercise.timeSec) return `${exercise.timeSec}s`
    return ''
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
      <div className="max-w-lg mx-auto space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">Cool Down & Stretch</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {stretch.durationMin[0]}-{stretch.durationMin[1]} min
            </p>
          </div>
          <button
            onClick={onCancel}
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            Cancel
          </button>
        </div>

        <div className="card space-y-1">
          {stretch.exercises.map((exercise) => (
            <Checkbox
              key={exercise.id}
              checked={completed.has(exercise.id)}
              onChange={() => toggleExercise(exercise.id)}
              label={exercise.name}
              description={formatDuration(exercise)}
            />
          ))}
        </div>

        <div className="text-sm text-gray-500 dark:text-gray-400 text-center">
          {completed.size} of {stretch.exercises.length} completed
        </div>

        <button
          onClick={handleComplete}
          disabled={submitting}
          className="btn-primary w-full py-3 disabled:opacity-50"
        >
          {submitting ? 'Saving...' : 'Complete Quest!'}
        </button>
      </div>
    </div>
  )
}
