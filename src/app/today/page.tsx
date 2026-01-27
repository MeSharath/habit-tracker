'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { ResolvedWorkout } from '@/lib/program/types'
import { GamificationHeader } from '@/components/gamification/GamificationHeader'
import { TodayHeader } from '@/components/today/TodayHeader'
import { WarmupBlock } from '@/components/today/WarmupBlock'
import { MainBlock } from '@/components/today/MainBlock'
import { StretchBlock } from '@/components/today/StretchBlock'
import { WorkoutLogger } from '@/components/workout/WorkoutLogger'

interface TodayData {
  workout: ResolvedWorkout
  profile: {
    xp: number
    level: number
    streakCount: number
    onboardingComplete: boolean
  }
}

export default function TodayPage() {
  const router = useRouter()
  const [data, setData] = useState<TodayData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isLogging, setIsLogging] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login')
      } else {
        setIsAuthenticated(true)
      }
    }
    checkAuth()
  }, [router, supabase.auth])

  useEffect(() => {
    if (isAuthenticated) {
      fetchTodayData()
    }
  }, [isAuthenticated])

  const fetchTodayData = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/today')
      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Failed to fetch workout')
      }

      // Redirect to onboarding if not complete
      if (!result.profile.onboardingComplete) {
        router.push('/onboarding')
        return
      }

      setData(result)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const handleStartWorkout = () => {
    setIsLogging(true)
  }

  const handleWorkoutComplete = () => {
    setIsLogging(false)
    fetchTodayData() // Refresh data after completing workout
  }

  if (!isAuthenticated || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-xl">Loading your quest...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="card text-center space-y-4 max-w-md">
          <div className="text-red-500 text-lg">Error loading workout</div>
          <p className="text-gray-600 dark:text-gray-400">{error}</p>
          <button onClick={fetchTodayData} className="btn-primary">
            Try Again
          </button>
        </div>
      </div>
    )
  }

  if (!data) {
    return null
  }

  const { workout, profile } = data

  if (isLogging) {
    return (
      <WorkoutLogger
        workout={workout}
        onComplete={handleWorkoutComplete}
        onCancel={() => setIsLogging(false)}
      />
    )
  }

  return (
    <div className="min-h-screen pb-20">
      <GamificationHeader xp={profile.xp} level={profile.level} streak={profile.streakCount} />

      <main className="max-w-lg mx-auto p-4 space-y-4">
        <TodayHeader
          phaseName={workout.phaseName}
          week={workout.week}
          dayOfWeek={workout.dayOfWeek}
          dayType={workout.dayType}
          isDeload={workout.isDeload}
        />

        {/* Warmup */}
        {workout.warmup && (
          <WarmupBlock warmup={workout.warmup} />
        )}

        {/* Main workout content */}
        <MainBlock workout={workout} />

        {/* Stretch */}
        {workout.stretch && (
          <StretchBlock stretch={workout.stretch} />
        )}

        {/* Activity for recovery days */}
        {workout.activity && (
          <div className="card">
            <h3 className="font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Recovery Activity
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              {workout.activity.replace('_', ' ')}
              {workout.activityDurationMin && (
                <span className="ml-2 text-sm">
                  ({workout.activityDurationMin[0]}-{workout.activityDurationMin[1]} min)
                </span>
              )}
            </p>
          </div>
        )}

        {/* Notes */}
        {workout.notes && (
          <div className="card bg-amber-50 dark:bg-amber-900/20">
            <p className="text-amber-800 dark:text-amber-200 text-sm">{workout.notes}</p>
          </div>
        )}

        {/* Start Workout Button */}
        <button
          onClick={handleStartWorkout}
          className="btn-primary w-full text-lg py-4"
        >
          Start Quest
        </button>
      </main>
    </div>
  )
}
