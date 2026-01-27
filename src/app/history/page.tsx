'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { toast } from 'sonner'

interface ExerciseDetail {
  exerciseId: string
  family?: string
  sets: Array<{ reps?: number; time?: number; completed: boolean }>
  rir?: number
}

interface WorkoutSession {
  id: string
  date: string
  phaseId: string
  week: number
  dayOfWeek: number
  dayType: string
  completed: boolean
  xpEarned: number
  exercises: ExerciseDetail[]
}

interface HistoryData {
  sessions: WorkoutSession[]
  pagination: {
    page: number
    limit: number
    totalCount: number
    totalPages: number
    hasMore: boolean
  }
  stats: {
    totalWorkouts: number
    totalXp: number
  }
}

export default function HistoryPage() {
  const router = useRouter()
  const [data, setData] = useState<HistoryData | null>(null)
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [expandedSession, setExpandedSession] = useState<string | null>(null)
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
      fetchHistory()
    }
  }, [isAuthenticated, page])

  const fetchHistory = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/history?page=${page}&limit=10`)
      if (!response.ok) throw new Error('Failed to fetch history')
      const result = await response.json()
      setData(result)
    } catch (error) {
      console.error('Error fetching history:', error)
      toast.error('Failed to load workout history')
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  const formatDayType = (dayType: string) => {
    return dayType.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())
  }

  const getTotalSets = (exercises: ExerciseDetail[]) => {
    return exercises.reduce((acc, ex) => acc + ex.sets.filter((s) => s.completed).length, 0)
  }

  if (!isAuthenticated || (loading && !data)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm sticky top-0 z-10">
        <div className="max-w-lg mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/profile" className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
            ← Back
          </Link>
          <h1 className="font-bold">Workout History</h1>
          <div className="w-12" /> {/* Spacer for centering */}
        </div>
      </header>

      <main className="max-w-lg mx-auto p-4 space-y-4">
        {/* Stats Summary */}
        {data && (
          <div className="grid grid-cols-2 gap-3">
            <div className="card text-center">
              <div className="text-2xl font-bold text-primary-600">{data.stats.totalWorkouts}</div>
              <div className="text-xs text-gray-500">Total Workouts</div>
            </div>
            <div className="card text-center">
              <div className="text-2xl font-bold text-accent-600">{data.stats.totalXp}</div>
              <div className="text-xs text-gray-500">Total XP Earned</div>
            </div>
          </div>
        )}

        {/* Sessions List */}
        {data?.sessions.length === 0 ? (
          <div className="card text-center py-8">
            <div className="text-4xl mb-3">🏋️</div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-1">No workouts yet</h3>
            <p className="text-gray-500 text-sm mb-4">Complete your first quest to see it here!</p>
            <Link href="/today" className="btn-primary inline-block px-6 py-2">
              Start Today&apos;s Quest
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {data?.sessions.map((session) => (
              <div key={session.id} className="card">
                <button
                  onClick={() =>
                    setExpandedSession(expandedSession === session.id ? null : session.id)
                  }
                  className="w-full text-left"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-medium text-gray-900 dark:text-white">
                        {formatDate(session.date)}
                      </div>
                      <div className="text-sm text-gray-500">
                        Week {session.week} • {formatDayType(session.dayType)}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-primary-600 font-medium">+{session.xpEarned} XP</div>
                      <div className="text-xs text-gray-500">
                        {getTotalSets(session.exercises)} sets
                      </div>
                    </div>
                  </div>

                  {/* Expand indicator */}
                  <div className="flex justify-center mt-2">
                    <span
                      className={`text-gray-400 transition-transform ${
                        expandedSession === session.id ? 'rotate-180' : ''
                      }`}
                    >
                      ▼
                    </span>
                  </div>
                </button>

                {/* Expanded Details */}
                {expandedSession === session.id && (
                  <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
                    <h4 className="text-xs font-medium text-gray-500 uppercase mb-2">
                      Exercises
                    </h4>
                    <div className="space-y-2">
                      {session.exercises.map((exercise, idx) => {
                        const completedSets = exercise.sets.filter((s) => s.completed)
                        if (completedSets.length === 0) return null

                        return (
                          <div
                            key={idx}
                            className="flex justify-between items-center text-sm py-1"
                          >
                            <div className="text-gray-700 dark:text-gray-300">
                              {exercise.family
                                ? exercise.family.replace(/_/g, ' ')
                                : exercise.exerciseId}
                            </div>
                            <div className="text-gray-500">
                              {completedSets.map((set, setIdx) => (
                                <span key={setIdx}>
                                  {set.reps ? `${set.reps}` : set.time ? `${set.time}s` : '-'}
                                  {setIdx < completedSets.length - 1 && ', '}
                                </span>
                              ))}
                              {exercise.rir !== undefined && (
                                <span className="text-xs text-gray-400 ml-1">
                                  (RIR {exercise.rir})
                                </span>
                              )}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {data && data.pagination.totalPages > 1 && (
          <div className="flex justify-center gap-2 pt-4">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-4 py-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              Previous
            </button>
            <span className="px-4 py-2 text-gray-600 dark:text-gray-400">
              {page} / {data.pagination.totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(data.pagination.totalPages, p + 1))}
              disabled={!data.pagination.hasMore}
              className="px-4 py-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              Next
            </button>
          </div>
        )}
      </main>
    </div>
  )
}
