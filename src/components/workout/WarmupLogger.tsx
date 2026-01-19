'use client'

import { useState } from 'react'
import { ResolvedWarmup } from '@/lib/program/types'
import { Checkbox } from '../ui/Checkbox'

interface WarmupLoggerProps {
  warmup: ResolvedWarmup
  onComplete: (completedIds: string[]) => void
  onCancel: () => void
}

export function WarmupLogger({ warmup, onComplete, onCancel }: WarmupLoggerProps) {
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

  const formatDuration = (exercise: ResolvedWarmup['exercises'][0]) => {
    if (exercise.reps) return `${exercise.reps} reps`
    if (exercise.timeEachSec) return `${exercise.timeEachSec}s each`
    if (exercise.timeSec) return `${exercise.timeSec}s`
    return ''
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
      <div className="max-w-lg mx-auto space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">Warm-up</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {warmup.durationMin[0]}-{warmup.durationMin[1]} min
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
          {warmup.exercises.map((exercise) => (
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
          {completed.size} of {warmup.exercises.length} completed
        </div>

        <button
          onClick={handleComplete}
          className="btn-primary w-full py-3"
        >
          Continue to Main Block
        </button>
      </div>
    </div>
  )
}
