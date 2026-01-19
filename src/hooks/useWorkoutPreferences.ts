'use client'

import { useState, useEffect, useCallback } from 'react'

export interface WorkoutPreferences {
  showFormTips: boolean
  showExerciseMedia: boolean
  restTimerEnabled: boolean
  restTimeStrength: number
  restTimeSkill: number
  restTimeHold: number
}

const DEFAULT_PREFERENCES: WorkoutPreferences = {
  showFormTips: true,
  showExerciseMedia: false,
  restTimerEnabled: true,
  restTimeStrength: 90,
  restTimeSkill: 60,
  restTimeHold: 30,
}

const STORAGE_KEY = 'workout-preferences'

export function useWorkoutPreferences() {
  const [preferences, setPreferencesState] = useState<WorkoutPreferences>(DEFAULT_PREFERENCES)
  const [mounted, setMounted] = useState(false)

  // Initialize from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        setPreferencesState({ ...DEFAULT_PREFERENCES, ...parsed })
      }
    } catch {
      // Use defaults on error
    }
    setMounted(true)
  }, [])

  // Save to localStorage when preferences change
  const setPreferences = useCallback((updates: Partial<WorkoutPreferences>) => {
    setPreferencesState((prev) => {
      const next = { ...prev, ...updates }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      return next
    })
  }, [])

  // Reset to defaults
  const resetPreferences = useCallback(() => {
    setPreferencesState(DEFAULT_PREFERENCES)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_PREFERENCES))
  }, [])

  // Get rest time based on exercise type
  const getRestTime = useCallback(
    (exerciseType: 'strength' | 'skill' | 'hold'): number => {
      switch (exerciseType) {
        case 'strength':
          return preferences.restTimeStrength
        case 'skill':
          return preferences.restTimeSkill
        case 'hold':
          return preferences.restTimeHold
        default:
          return preferences.restTimeStrength
      }
    },
    [preferences]
  )

  return {
    preferences,
    setPreferences,
    resetPreferences,
    getRestTime,
    mounted,
  }
}
