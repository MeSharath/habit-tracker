'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { loadProgram, getExerciseFamily } from '@/lib/program/loader'
import { BadgeModal } from '@/components/profile/BadgeModal'
import { ProgressChart } from '@/components/profile/ProgressChart'
import { ThemeToggle } from '@/components/ui/ThemeToggle'

interface Badge {
  id: string
  name: string
  description: string
  icon: string | null
  earnedAt: string
}

interface ProfileData {
  profile: {
    xp: number
    level: number
    streakCount: number
    currentPhaseId: string
    currentWeek: number
    currentDayOfWeek: number
    pullProgressionIndex: number
    pushProgressionIndex: number
    squatProgressionIndex: number
    hingeProgressionIndex: number
    coreAntiExtIndex: number
    coreFlexionIndex: number
  }
  badges: Badge[]
  recentSessions: {
    id: string
    date: string
    dayType: string
    xpEarned: number
    completed: boolean
  }[]
  totalSessions: number
}

export default function ProfilePage() {
  const router = useRouter()
  const [data, setData] = useState<ProfileData | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedBadge, setSelectedBadge] = useState<Badge | null>(null)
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
      fetchProfile()
    }
  }, [isAuthenticated])

  const fetchProfile = async () => {
    try {
      const response = await fetch('/api/profile')
      const result = await response.json()
      setData(result)
    } catch (error) {
      console.error('Error fetching profile:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  if (!isAuthenticated || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse">Loading...</div>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div>Error loading profile</div>
      </div>
    )
  }

  const { profile, badges, recentSessions, totalSessions } = data
  const xpProgress = profile.xp % 100

  // Get progression names
  const getProgressionName = (family: string, index: number) => {
    const familyData = getExerciseFamily(family)
    if (!familyData) return 'Unknown'
    const prog = familyData.progressions[index]
    return prog ? prog.name : 'Unknown'
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm">
        <div className="max-w-lg mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/today" className="text-gray-500 hover:text-gray-700">
            ← Back
          </Link>
          <h1 className="font-bold">Profile</h1>
          <button onClick={handleSignOut} className="text-red-500 text-sm">
            Sign Out
          </button>
        </div>
      </header>

      <main className="max-w-lg mx-auto p-4 space-y-4">
        {/* Level & XP Card */}
        <div className="card text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary-100 dark:bg-primary-900 mb-3">
            <span className="text-3xl font-bold text-primary-600 dark:text-primary-400">
              {profile.level}
            </span>
          </div>
          <h2 className="text-xl font-bold">Level {profile.level}</h2>
          <p className="text-gray-500 text-sm mb-4">{profile.xp} total XP</p>

          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
            <div
              className="bg-primary-500 h-3 rounded-full transition-all"
              style={{ width: `${xpProgress}%` }}
            />
          </div>
          <p className="text-xs text-gray-500 mt-1">{xpProgress}/100 XP to next level</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-2">
          <div className="card text-center py-3">
            <div className="text-xl font-bold text-orange-500">{profile.streakCount}</div>
            <div className="text-xs text-gray-500">Streak</div>
          </div>
          <div className="card text-center py-3">
            <div className="text-xl font-bold text-primary-600">{profile.currentWeek}</div>
            <div className="text-xs text-gray-500">Week</div>
          </div>
          <div className="card text-center py-3">
            <div className="text-xl font-bold text-green-600">{totalSessions}</div>
            <div className="text-xs text-gray-500">Workouts</div>
          </div>
          <div className="card text-center py-3">
            <div className="text-xl font-bold text-accent-600">{badges.length}</div>
            <div className="text-xs text-gray-500">Badges</div>
          </div>
        </div>

        {/* Progress Chart */}
        <div className="card">
          <h3 className="font-semibold mb-4">Program Progress</h3>
          <ProgressChart
            currentWeek={profile.currentWeek}
            currentPhaseId={profile.currentPhaseId}
          />
        </div>

        {/* Progression Levels */}
        <div className="card">
          <h3 className="font-semibold mb-3">Your Progression Levels</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Pull</span>
              <span className="font-medium">{getProgressionName('pull', profile.pullProgressionIndex)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Push</span>
              <span className="font-medium">{getProgressionName('push', profile.pushProgressionIndex)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Squat</span>
              <span className="font-medium">{getProgressionName('squat', profile.squatProgressionIndex)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Hinge</span>
              <span className="font-medium">{getProgressionName('hinge', profile.hingeProgressionIndex)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Core (Anti-ext)</span>
              <span className="font-medium">{getProgressionName('core_anti_extension', profile.coreAntiExtIndex)}</span>
            </div>
          </div>
        </div>

        {/* Badges */}
        <div className="card">
          <h3 className="font-semibold mb-3">Badges ({badges.length})</h3>
          {badges.length === 0 ? (
            <p className="text-gray-500 text-sm">Complete workouts to earn badges!</p>
          ) : (
            <div className="grid grid-cols-4 gap-3">
              {badges.map((badge) => (
                <button
                  key={badge.id}
                  onClick={() => setSelectedBadge(badge)}
                  className="text-center p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  <div className="text-3xl mb-1">{badge.icon || '🏅'}</div>
                  <div className="text-xs font-medium truncate">{badge.name}</div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Analytics Link */}
        <Link href="/analytics" className="card block hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-semibold">View Analytics</h3>
              <p className="text-sm text-gray-500">Weekly volume, adherence, and more</p>
            </div>
            <span className="text-gray-400">→</span>
          </div>
        </Link>

        {/* Recent Activity */}
        <div className="card">
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-semibold">Recent Activity</h3>
            {recentSessions.length > 0 && (
              <Link
                href="/history"
                className="text-sm text-primary-600 hover:text-primary-700"
              >
                View All
              </Link>
            )}
          </div>
          {recentSessions.length === 0 ? (
            <p className="text-gray-500 text-sm">No workouts yet. Start your first quest!</p>
          ) : (
            <div className="space-y-2">
              {recentSessions.map((session) => (
                <div
                  key={session.id}
                  className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-gray-700 last:border-0"
                >
                  <div>
                    <div className="text-sm font-medium">
                      {new Date(session.date).toLocaleDateString()}
                    </div>
                    <div className="text-xs text-gray-500">{session.dayType.replace(/_/g, ' ')}</div>
                  </div>
                  <div className="text-sm text-primary-600">+{session.xpEarned} XP</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Settings */}
        <div className="card">
          <h3 className="font-semibold mb-3">Settings</h3>
          <div className="flex justify-between items-center">
            <div>
              <div className="text-sm font-medium">Theme</div>
              <div className="text-xs text-gray-500">Toggle light/dark mode</div>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </main>

      {/* Badge Modal */}
      <BadgeModal badge={selectedBadge} onClose={() => setSelectedBadge(null)} />
    </div>
  )
}
