'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRequireAuth } from '@/hooks/useRequireAuth'
import { AnalyticsSkeleton, PageSkeleton } from '@/components/Skeleton'
import { ErrorBoundary } from '@/components/ErrorBoundary'

interface AnalyticsData {
  weeklyVolume: Array<{ week: string; sets: number }>
  progressionHistory: Record<string, Array<{ date: string; index: number }>>
  adherenceRate: { rate: number; completed: number; expected: number }
  streakHistory: Array<{ date: string; completed: boolean }>
  totalStats: {
    totalWorkouts: number
    totalXp: number
    totalSets: number
    currentStreak: number
    currentWeek: number
    currentPhase: string
  }
}

export default function AnalyticsPage() {
  const { isAuthenticated, loading: authLoading } = useRequireAuth()
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (isAuthenticated) {
      fetchAnalytics()
    }
  }, [isAuthenticated])

  const fetchAnalytics = async () => {
    try {
      setError(null)
      const response = await fetch('/api/analytics')
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || 'Failed to fetch analytics')
      }
      const result = await response.json()
      setData(result.data || result)
    } catch (err) {
      console.error('Error fetching analytics:', err)
      setError(err instanceof Error ? err.message : 'Failed to load analytics')
    } finally {
      setLoading(false)
    }
  }

  if (authLoading || (!isAuthenticated && !error)) {
    return (
      <PageSkeleton>
        <AnalyticsSkeleton />
      </PageSkeleton>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col items-center justify-center p-4">
        <div className="text-red-500 text-lg mb-4">{error}</div>
        <button
          onClick={fetchAnalytics}
          className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
        >
          Try again
        </button>
      </div>
    )
  }

  if (loading) {
    return (
      <PageSkeleton>
        <AnalyticsSkeleton />
      </PageSkeleton>
    )
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col items-center justify-center p-4">
        <div className="text-gray-500 text-lg mb-4">No analytics data available</div>
        <Link href="/today" className="text-primary-600 hover:underline">
          Start your first workout
        </Link>
      </div>
    )
  }

  const maxVolume = Math.max(...data.weeklyVolume.map((w) => w.sets), 1)

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm sticky top-0 z-10">
        <div className="max-w-lg mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/profile" className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
            ← Back
          </Link>
          <h1 className="font-bold">Analytics</h1>
          <div className="w-12" />
        </div>
      </header>

      <main className="max-w-lg mx-auto p-4 space-y-4">
        {/* Summary Stats */}
        <div className="grid grid-cols-2 gap-3">
          <div className="card text-center">
            <div className="text-2xl font-bold text-primary-600">{data.totalStats.totalWorkouts}</div>
            <div className="text-xs text-gray-500">Total Workouts</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold text-accent-600">{data.totalStats.totalXp}</div>
            <div className="text-xs text-gray-500">Total XP</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold text-green-600">{data.totalStats.totalSets}</div>
            <div className="text-xs text-gray-500">Total Sets</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold text-orange-500">{data.totalStats.currentStreak}</div>
            <div className="text-xs text-gray-500">Current Streak</div>
          </div>
        </div>

        {/* Adherence Rate */}
        <div className="card">
          <h3 className="font-semibold mb-3">Workout Adherence</h3>
          <div className="flex items-center gap-4">
            <div className="relative w-20 h-20">
              <svg className="w-20 h-20 transform -rotate-90">
                <circle
                  cx="40"
                  cy="40"
                  r="36"
                  stroke="currentColor"
                  strokeWidth="8"
                  fill="none"
                  className="text-gray-200 dark:text-gray-700"
                />
                <circle
                  cx="40"
                  cy="40"
                  r="36"
                  stroke="currentColor"
                  strokeWidth="8"
                  fill="none"
                  strokeDasharray={`${(data.adherenceRate.rate / 100) * 226} 226`}
                  className="text-primary-500"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-lg font-bold">{data.adherenceRate.rate}%</span>
              </div>
            </div>
            <div className="flex-1">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {data.adherenceRate.completed} of {data.adherenceRate.expected} expected workouts
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Based on 3 workouts per week
              </p>
            </div>
          </div>
        </div>

        {/* Weekly Volume Chart */}
        <div className="card">
          <h3 className="font-semibold mb-3">Weekly Volume</h3>
          {data.weeklyVolume.length === 0 ? (
            <p className="text-gray-500 text-sm">No data yet</p>
          ) : (
            <div className="space-y-2">
              {data.weeklyVolume.map((week) => (
                <div key={week.week} className="flex items-center gap-2">
                  <div className="w-20 text-xs text-gray-500 truncate">
                    {formatWeek(week.week)}
                  </div>
                  <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-4">
                    <div
                      className="bg-primary-500 h-4 rounded-full transition-all"
                      style={{ width: `${(week.sets / maxVolume) * 100}%` }}
                    />
                  </div>
                  <div className="w-8 text-xs text-gray-600 dark:text-gray-400 text-right">
                    {week.sets}
                  </div>
                </div>
              ))}
            </div>
          )}
          <p className="text-xs text-gray-500 mt-2">Sets completed per week</p>
        </div>

        {/* 30-Day Activity Heatmap */}
        <div className="card">
          <h3 className="font-semibold mb-3">Last 30 Days</h3>
          <div className="grid grid-cols-10 gap-1">
            {data.streakHistory.map((day) => (
              <div
                key={day.date}
                className={`w-full aspect-square rounded-sm ${
                  day.completed
                    ? 'bg-primary-500'
                    : 'bg-gray-200 dark:bg-gray-700'
                }`}
                title={`${day.date}: ${day.completed ? 'Completed' : 'Rest'}`}
              />
            ))}
          </div>
          <div className="flex justify-between mt-2 text-xs text-gray-500">
            <span>30 days ago</span>
            <span>Today</span>
          </div>
        </div>

        {/* Progression Summary */}
        <div className="card">
          <h3 className="font-semibold mb-3">Exercise Families Worked</h3>
          <div className="space-y-2">
            {Object.entries(data.progressionHistory).map(([family, history]) => (
              <div key={family} className="flex justify-between items-center">
                <span className="text-sm text-gray-600 dark:text-gray-400 capitalize">
                  {family.replace(/_/g, ' ')}
                </span>
                <span className="text-sm font-medium">
                  {history.length} sessions
                </span>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}

function formatWeek(dateStr: string) {
  const date = new Date(dateStr)
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}
