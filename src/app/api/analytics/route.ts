import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get user profile
    const profile = await prisma.userProfile.findUnique({
      where: { userId: user.id },
    })

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
    }

    // Get all workout sessions
    const sessions = await prisma.workoutSession.findMany({
      where: { userId: user.id },
      orderBy: { date: 'asc' },
    })

    // Calculate weekly volume (total sets over time)
    const weeklyVolume = calculateWeeklyVolume(sessions)

    // Get progression history from exercise exposures
    const exposures = await prisma.exerciseExposure.findMany({
      where: { userId: user.id },
      orderBy: { date: 'asc' },
    })

    const progressionHistory = calculateProgressionHistory(exposures, profile)

    // Calculate adherence rate
    const adherenceRate = calculateAdherenceRate(sessions, profile)

    // Build streak history (days with workouts)
    const streakHistory = buildStreakHistory(sessions)

    // Get total stats
    const totalStats = {
      totalWorkouts: sessions.length,
      totalXp: sessions.reduce((sum, s) => sum + s.xpEarned, 0),
      totalSets: exposures.reduce((sum, e) => sum + e.sets, 0),
      currentStreak: profile.streakCount,
      currentWeek: profile.currentWeek,
      currentPhase: profile.currentPhaseId,
    }

    return NextResponse.json({
      weeklyVolume,
      progressionHistory,
      adherenceRate,
      streakHistory,
      totalStats,
    })
  } catch (error) {
    console.error('Error fetching analytics:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

interface Session {
  date: Date
  payload: unknown
}

function calculateWeeklyVolume(sessions: Session[]) {
  const weeklyData: Record<string, number> = {}

  sessions.forEach((session) => {
    const date = new Date(session.date)
    // Get the Monday of the week
    const day = date.getDay()
    const diff = date.getDate() - day + (day === 0 ? -6 : 1)
    const monday = new Date(date.setDate(diff))
    const weekKey = monday.toISOString().split('T')[0]

    // Count sets from payload
    const payload = typeof session.payload === 'string'
      ? JSON.parse(session.payload)
      : session.payload
    const exercises = Array.isArray(payload) ? payload : []
    const totalSets = exercises.reduce((sum: number, ex: { sets?: Array<{ completed?: boolean }> }) => {
      const completedSets = (ex.sets || []).filter((s: { completed?: boolean }) => s.completed).length
      return sum + completedSets
    }, 0)

    weeklyData[weekKey] = (weeklyData[weekKey] || 0) + totalSets
  })

  // Convert to array and sort
  return Object.entries(weeklyData)
    .map(([week, sets]) => ({ week, sets }))
    .sort((a, b) => a.week.localeCompare(b.week))
    .slice(-12) // Last 12 weeks
}

interface Exposure {
  date: Date
  exerciseFamily: string
}

interface Profile {
  pullProgressionIndex: number
  pushProgressionIndex: number
  squatProgressionIndex: number
  hingeProgressionIndex: number
  coreAntiExtIndex: number
  coreFlexionIndex: number
}

function calculateProgressionHistory(exposures: Exposure[], profile: Profile) {
  const families = ['pull', 'push', 'squat', 'hinge', 'core_anti_extension']
  const history: Record<string, Array<{ date: string; index: number }>> = {}

  families.forEach((family) => {
    const familyExposures = exposures.filter((e) => e.exerciseFamily === family)

    // For now, just track that the family was worked on each date
    // In a more complete implementation, we'd track the actual progression index at each point
    const currentIndex = getProgressionIndex(profile, family)

    history[family] = familyExposures.map((e) => ({
      date: new Date(e.date).toISOString().split('T')[0],
      index: currentIndex, // Simplified - in production, track historical indices
    }))
  })

  return history
}

function getProgressionIndex(profile: Profile, family: string): number {
  switch (family) {
    case 'pull': return profile.pullProgressionIndex
    case 'push': return profile.pushProgressionIndex
    case 'squat': return profile.squatProgressionIndex
    case 'hinge': return profile.hingeProgressionIndex
    case 'core_anti_extension': return profile.coreAntiExtIndex
    default: return 0
  }
}

interface ProfileForAdherence {
  currentWeek: number
  createdAt: Date
}

function calculateAdherenceRate(sessions: Session[], profile: ProfileForAdherence) {
  if (sessions.length === 0) return { rate: 0, completed: 0, expected: 0 }

  // Calculate expected workouts (3 per week)
  const weeksActive = profile.currentWeek || 1
  const expectedWorkouts = weeksActive * 3

  // Count completed workouts
  const completedWorkouts = sessions.length

  const rate = Math.min(100, Math.round((completedWorkouts / expectedWorkouts) * 100))

  return {
    rate,
    completed: completedWorkouts,
    expected: expectedWorkouts,
  }
}

function buildStreakHistory(sessions: Session[]) {
  // Get unique dates with workouts
  const workoutDates = new Set(
    sessions.map((s) => new Date(s.date).toISOString().split('T')[0])
  )

  // Build last 30 days
  const history: Array<{ date: string; completed: boolean }> = []
  const today = new Date()

  for (let i = 29; i >= 0; i--) {
    const date = new Date(today)
    date.setDate(date.getDate() - i)
    const dateStr = date.toISOString().split('T')[0]
    history.push({
      date: dateStr,
      completed: workoutDates.has(dateStr),
    })
  }

  return history
}
