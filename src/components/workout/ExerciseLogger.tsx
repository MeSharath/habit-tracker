'use client'

import { useState, useEffect, useCallback } from 'react'
import { ResolvedExercise } from '@/lib/program/types'
import { ExerciseLog } from './WorkoutLogger'
import { RestTimer } from './RestTimer'
import { FormTips } from './FormTips'
import { getFormTips } from '@/lib/formTips'
import { useWorkoutPreferences } from '@/hooks/useWorkoutPreferences'

interface ExerciseLoggerProps {
  exercise: ResolvedExercise
  log?: ExerciseLog
  onUpdate: (log: ExerciseLog) => void
  onComplete: () => void
  isLast: boolean
}

export function ExerciseLogger({
  exercise,
  log,
  onUpdate,
  onComplete,
  isLast,
}: ExerciseLoggerProps) {
  const { preferences, getRestTime } = useWorkoutPreferences()
  const [showRestTimer, setShowRestTimer] = useState(false)
  const [restTimerSeconds, setRestTimerSeconds] = useState(90)

  // Get form tips for this exercise
  const formTips = getFormTips(exercise.id)

  // Initialize sets with defaults
  const [sets, setSets] = useState<{ reps?: number; time?: number; completed: boolean }[]>(() => {
    if (log?.sets) return log.sets

    const defaultReps = exercise.reps ? exercise.reps[0] : undefined
    const defaultTime = exercise.timeSec
      ? Array.isArray(exercise.timeSec)
        ? exercise.timeSec[0]
        : exercise.timeSec
      : undefined

    return Array(exercise.sets)
      .fill(null)
      .map(() => ({
        reps: defaultReps,
        time: defaultTime,
        completed: false,
      }))
  })

  const [rir, setRir] = useState<number>(log?.rir ?? 2)

  // Update parent when sets change
  useEffect(() => {
    onUpdate({
      exerciseId: exercise.id,
      family: exercise.family,
      sets,
      rir,
    })
  }, [sets, rir, exercise.id, exercise.family, onUpdate])

  const toggleSetComplete = useCallback((index: number) => {
    setSets((prev) => {
      const next = [...prev]
      const wasCompleted = next[index].completed
      next[index] = { ...next[index], completed: !wasCompleted }

      // Show rest timer when completing a set (not the last set, and not unchecking)
      if (!wasCompleted && preferences.restTimerEnabled && index < exercise.sets - 1) {
        // Determine exercise category for rest time
        const exerciseCategory = exercise.type === 'time' ? 'hold' : 'strength'
        const restTime = getRestTime(exerciseCategory)
        setRestTimerSeconds(restTime)
        setShowRestTimer(true)
      }

      return next
    })
  }, [exercise.sets, exercise.type, preferences.restTimerEnabled, getRestTime])

  const updateReps = (index: number, delta: number) => {
    setSets((prev) => {
      const next = [...prev]
      const currentReps = next[index].reps || 0
      next[index] = { ...next[index], reps: Math.max(0, currentReps + delta) }
      return next
    })
  }

  const updateTime = (index: number, delta: number) => {
    setSets((prev) => {
      const next = [...prev]
      const currentTime = next[index].time || 0
      next[index] = { ...next[index], time: Math.max(0, currentTime + delta) }
      return next
    })
  }

  const allSetsCompleted = sets.every((s) => s.completed)

  const handleRestTimerComplete = useCallback(() => {
    setShowRestTimer(false)
  }, [])

  const handleRestTimerSkip = useCallback(() => {
    setShowRestTimer(false)
  }, [])

  return (
    <>
      {/* Rest Timer Overlay */}
      {showRestTimer && (
        <RestTimer
          initialSeconds={restTimerSeconds}
          onComplete={handleRestTimerComplete}
          onSkip={handleRestTimerSkip}
        />
      )}
    <div className="card space-y-4">
      {/* Exercise header */}
      <div>
        <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">
          {exercise.name}
        </h3>
        <p className="text-gray-500 text-sm mt-1">
          {exercise.sets} sets ×{' '}
          {exercise.reps
            ? `${exercise.reps[0]}-${exercise.reps[1]} reps`
            : exercise.timeSec
            ? Array.isArray(exercise.timeSec)
              ? `${exercise.timeSec[0]}-${exercise.timeSec[1]}s`
              : `${exercise.timeSec}s`
            : ''}
          {exercise.perSide && ' per side'}
        </p>
        {exercise.notes && (
          <p className="text-amber-600 dark:text-amber-400 text-sm mt-1">{exercise.notes}</p>
        )}

        {/* Form Tips */}
        {preferences.showFormTips && formTips && (
          <FormTips tips={formTips} showMedia={preferences.showExerciseMedia} />
        )}
      </div>

      {/* Sets */}
      <div className="space-y-3">
        {sets.map((set, index) => (
          <div
            key={index}
            className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
              set.completed
                ? 'bg-green-100 dark:bg-green-900/30'
                : 'bg-gray-100 dark:bg-gray-800'
            }`}
          >
            <span className="font-medium w-8">#{index + 1}</span>

            {/* Reps input */}
            {exercise.type === 'reps' && (
              <div className="flex items-center gap-2 flex-1">
                <button
                  onClick={() => updateReps(index, -1)}
                  className="w-10 h-10 rounded-full bg-white dark:bg-gray-700 shadow flex items-center justify-center text-xl font-bold"
                >
                  -
                </button>
                <span className="text-xl font-bold w-12 text-center">{set.reps}</span>
                <button
                  onClick={() => updateReps(index, 1)}
                  className="w-10 h-10 rounded-full bg-white dark:bg-gray-700 shadow flex items-center justify-center text-xl font-bold"
                >
                  +
                </button>
                <span className="text-gray-500 text-sm ml-1">reps</span>
              </div>
            )}

            {/* Time input */}
            {exercise.type === 'time' && (
              <div className="flex items-center gap-2 flex-1">
                <button
                  onClick={() => updateTime(index, -5)}
                  className="w-10 h-10 rounded-full bg-white dark:bg-gray-700 shadow flex items-center justify-center text-xl font-bold"
                >
                  -
                </button>
                <span className="text-xl font-bold w-12 text-center">{set.time}s</span>
                <button
                  onClick={() => updateTime(index, 5)}
                  className="w-10 h-10 rounded-full bg-white dark:bg-gray-700 shadow flex items-center justify-center text-xl font-bold"
                >
                  +
                </button>
              </div>
            )}

            {/* Complete button */}
            <button
              onClick={() => toggleSetComplete(index)}
              className={`w-12 h-12 rounded-full flex items-center justify-center text-xl transition-colors ${
                set.completed
                  ? 'bg-green-500 text-white'
                  : 'bg-white dark:bg-gray-700 text-gray-400'
              }`}
            >
              {set.completed ? '✓' : '○'}
            </button>
          </div>
        ))}
      </div>

      {/* RIR selector */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Reps in Reserve (RIR)
        </label>
        <div className="flex gap-2">
          {[0, 1, 2, 3, 4].map((value) => (
            <button
              key={value}
              onClick={() => setRir(value)}
              className={`flex-1 py-2 rounded-lg font-medium transition-colors ${
                rir === value
                  ? 'bg-primary-500 text-white'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
              }`}
            >
              {value}
            </button>
          ))}
        </div>
        <p className="text-xs text-gray-500 mt-1">
          How many more reps could you have done? (2+ means good form)
        </p>
      </div>

      {/* Next button */}
      <button
        onClick={onComplete}
        disabled={!allSetsCompleted}
        className="btn-primary w-full py-3 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isLast ? 'Finish Exercises' : 'Next Exercise'}
      </button>
    </div>
    </>
  )
}
