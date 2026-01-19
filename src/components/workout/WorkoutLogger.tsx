'use client'

import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import { ResolvedWorkout } from '@/lib/program/types'
import { ExerciseLogger } from './ExerciseLogger'
import { WarmupLogger } from './WarmupLogger'
import { StretchLogger } from './StretchLogger'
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
  // Determine initial phase based on workout content
  const initialPhase: Phase = workout.warmup ? 'warmup' : 'main'
  const [phase, setPhase] = useState<Phase>(initialPhase)
  const [exerciseLogs, setExerciseLogs] = useState<Map<string, ExerciseLog>>(new Map())
  const [submitting, setSubmitting] = useState(false)
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0)
  const [warmupCompleted, setWarmupCompleted] = useState<string[]>([])
  const [stretchCompleted, setStretchCompleted] = useState<string[]>([])
  const [shouldSubmit, setShouldSubmit] = useState(false)

  const exercises = getWorkoutExercises(workout)

  const updateExerciseLog = (exerciseId: string, log: ExerciseLog) => {
    setExerciseLogs((prev) => {
      const next = new Map(prev)
      next.set(exerciseId, log)
      return next
    })
  }

  const handleWarmupComplete = (completedIds: string[]) => {
    setWarmupCompleted(completedIds)
    setPhase('main')
  }

  const handleExerciseComplete = () => {
    if (currentExerciseIndex < exercises.length - 1) {
      setCurrentExerciseIndex(currentExerciseIndex + 1)
    } else if (workout.stretch) {
      setPhase('stretch')
    } else {
      // No stretch phase, go directly to completion
      setPhase('complete')
      setShouldSubmit(true)
    }
  }

  // Effect to trigger submission when flagged
  useEffect(() => {
    if (shouldSubmit && phase === 'complete') {
      submitWorkout([])
      setShouldSubmit(false)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shouldSubmit, phase])

  const handleStretchComplete = async (completedIds: string[]) => {
    setStretchCompleted(completedIds)
    setPhase('complete')
    await submitWorkout(completedIds)
  }

  const submitWorkout = async (stretchIds: string[]) => {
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
          warmupCompleted: warmupCompleted,
          stretchCompleted: stretchIds,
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
  if (phase === 'warmup' && workout.warmup) {
    return (
      <WarmupLogger
        warmup={workout.warmup}
        onComplete={handleWarmupComplete}
        onCancel={onCancel}
      />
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
  if (phase === 'stretch' && workout.stretch) {
    return (
      <StretchLogger
        stretch={workout.stretch}
        onComplete={handleStretchComplete}
        onCancel={onCancel}
        submitting={submitting}
      />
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
