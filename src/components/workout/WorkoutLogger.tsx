'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { ResolvedWorkout, ResolvedExercise } from '@/lib/program/types'
import { ExerciseLogger } from './ExerciseLogger'
import { getWorkoutExercises } from '@/lib/program'

interface WorkoutLoggerProps {
  workout: ResolvedWorkout
  onComplete: () => void
  onCancel: () => void
}

export interface ExerciseLog {
  exerciseId: string
  family?: string
  sets: { reps?: number; time?: number; completed: boolean }[]
  rir?: number
}

type Phase = 'warmup' | 'main' | 'stretch' | 'complete'

export function WorkoutLogger({ workout, onComplete, onCancel }: WorkoutLoggerProps) {
  const [phase, setPhase] = useState<Phase>('warmup')
  const [exerciseLogs, setExerciseLogs] = useState<Map<string, ExerciseLog>>(new Map())
  const [submitting, setSubmitting] = useState(false)
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0)

  const exercises = getWorkoutExercises(workout)

  const updateExerciseLog = (exerciseId: string, log: ExerciseLog) => {
    setExerciseLogs((prev) => {
      const next = new Map(prev)
      next.set(exerciseId, log)
      return next
    })
  }

  const handleWarmupComplete = () => {
    setPhase('main')
  }

  const handleExerciseComplete = () => {
    if (currentExerciseIndex < exercises.length - 1) {
      setCurrentExerciseIndex(currentExerciseIndex + 1)
    } else {
      setPhase('stretch')
    }
  }

  const handleStretchComplete = async () => {
    setPhase('complete')
    await submitWorkout()
  }

  const submitWorkout = async () => {
    setSubmitting(true)
    try {
      const payload = Array.from(exerciseLogs.entries()).map(([exerciseId, log]) => ({
        exerciseId,
        family: log.family,
        sets: log.sets,
        rir: log.rir,
      }))

      const response = await fetch('/api/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phaseId: workout.phaseId,
          week: workout.week,
          dayOfWeek: workout.dayOfWeek,
          dayType: workout.dayType,
          exercises: payload,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to save workout')
      }

      const result = await response.json()

      // Show success toast with XP earned
      toast.success('Quest Complete!', {
        description: `+${result.xp?.earned || 0} XP earned`,
      })

      // Show badge toasts if any earned
      if (result.badges && result.badges.length > 0) {
        result.badges.forEach((badge: { name: string }) => {
          setTimeout(() => {
            toast.success('Badge Earned!', {
              description: badge.name,
            })
          }, 500)
        })
      }

      onComplete()
    } catch (error) {
      console.error('Error saving workout:', error)
      toast.error('Failed to save workout', {
        description: 'Please try again.',
      })
    } finally {
      setSubmitting(false)
    }
  }

  // Warmup phase
  if (phase === 'warmup') {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
        <div className="max-w-lg mx-auto space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold">Warm-up</h2>
            <button onClick={onCancel} className="text-gray-500 hover:text-gray-700">
              Cancel
            </button>
          </div>

          {workout.warmup && (
            <div className="space-y-3">
              {workout.warmup.exercises.map((exercise, idx) => (
                <div key={idx} className="card flex justify-between items-center">
                  <span>{exercise.name}</span>
                  <span className="text-gray-500">
                    {exercise.reps && `${exercise.reps} reps`}
                    {exercise.timeEachSec && `${exercise.timeEachSec}s each`}
                    {exercise.timeSec && `${exercise.timeSec}s`}
                  </span>
                </div>
              ))}
            </div>
          )}

          <button onClick={handleWarmupComplete} className="btn-primary w-full py-3">
            Warm-up Complete
          </button>
        </div>
      </div>
    )
  }

  // Main workout phase
  if (phase === 'main' && exercises.length > 0) {
    const currentExercise = exercises[currentExerciseIndex]

    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
        <div className="max-w-lg mx-auto">
          <div className="flex justify-between items-center mb-4">
            <div>
              <span className="text-sm text-gray-500">
                Exercise {currentExerciseIndex + 1} of {exercises.length}
              </span>
              <div className="h-1.5 w-32 bg-gray-200 dark:bg-gray-700 rounded-full mt-1">
                <div
                  className="h-full bg-primary-500 rounded-full transition-all"
                  style={{ width: `${((currentExerciseIndex + 1) / exercises.length) * 100}%` }}
                />
              </div>
            </div>
            <button onClick={onCancel} className="text-gray-500 hover:text-gray-700">
              Cancel
            </button>
          </div>

          <ExerciseLogger
            exercise={currentExercise}
            log={exerciseLogs.get(currentExercise.id)}
            onUpdate={(log) => updateExerciseLog(currentExercise.id, log)}
            onComplete={handleExerciseComplete}
            isLast={currentExerciseIndex === exercises.length - 1}
          />
        </div>
      </div>
    )
  }

  // Stretch phase
  if (phase === 'stretch') {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
        <div className="max-w-lg mx-auto space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold">Cool Down & Stretch</h2>
            <button onClick={onCancel} className="text-gray-500 hover:text-gray-700">
              Cancel
            </button>
          </div>

          {workout.stretch && (
            <div className="space-y-3">
              {workout.stretch.exercises.map((exercise, idx) => (
                <div key={idx} className="card flex justify-between items-center">
                  <span>{exercise.name}</span>
                  <span className="text-gray-500">
                    {exercise.reps && `${exercise.reps} reps`}
                    {exercise.timeEachSec && `${exercise.timeEachSec}s each`}
                    {exercise.timeSec && `${exercise.timeSec}s`}
                  </span>
                </div>
              ))}
            </div>
          )}

          <button
            onClick={handleStretchComplete}
            disabled={submitting}
            className="btn-primary w-full py-3 disabled:opacity-50"
          >
            {submitting ? 'Saving...' : 'Complete Quest!'}
          </button>
        </div>
      </div>
    )
  }

  // Complete phase (shouldn't normally show)
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 flex items-center justify-center">
      <div className="text-center">
        <div className="text-4xl mb-4">🎉</div>
        <h2 className="text-xl font-bold">Quest Complete!</h2>
        <p className="text-gray-500 mt-2">Saving your progress...</p>
      </div>
    </div>
  )
}
