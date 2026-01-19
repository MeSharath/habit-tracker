import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { recordExposure, evaluateProgression } from '@/lib/progression/evaluator'
import { applyProgressionResults, advanceDay } from '@/lib/progression/advancement'
import { calculateXp, calculateLevel } from '@/lib/gamification/xp'
import { updateStreak } from '@/lib/gamification/streak'
import { checkBadges } from '@/lib/gamification/badges'

interface ExercisePayload {
  exerciseId: string
  family?: string
  sets: { reps?: number; time?: number; completed: boolean }[]
  rir?: number
}

interface SessionPayload {
  phaseId: string
  week: number
  dayOfWeek: number
  dayType: string
  exercises: ExercisePayload[]
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = session.user.id
    const payload: SessionPayload = await request.json()

    // Get user profile
    const profile = await prisma.userProfile.findUnique({
      where: { userId },
    })

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
    }

    // Count completed sets
    let totalCompletedSets = 0
    const familiesWorked = new Set<string>()

    for (const exercise of payload.exercises) {
      const completedSets = exercise.sets.filter((s) => s.completed)
      totalCompletedSets += completedSets.length

      // Record exposures for progression tracking
      if (exercise.family && completedSets.length > 0) {
        familiesWorked.add(exercise.family)
        await recordExposure(userId, exercise.family, exercise.sets, exercise.rir)
      }
    }

    // Calculate XP
    const xpResult = calculateXp(totalCompletedSets, payload.dayType)

    // Save workout session
    await prisma.workoutSession.create({
      data: {
        userId,
        date: new Date(),
        phaseId: payload.phaseId,
        week: payload.week,
        dayOfWeek: payload.dayOfWeek,
        dayType: payload.dayType,
        completed: true,
        payload: JSON.stringify(payload.exercises),
        xpEarned: xpResult.totalXp,
      },
    })

    // Evaluate progressions for each worked family
    const progressionResults = await Promise.all(
      Array.from(familiesWorked).map(async (family) => {
        const currentIndex = getProgressionIndex(profile, family)
        return evaluateProgression(userId, family, currentIndex)
      })
    )

    // Apply progression changes
    await applyProgressionResults(userId, progressionResults)

    // Update XP and level
    const newTotalXp = profile.xp + xpResult.totalXp
    const newLevel = calculateLevel(newTotalXp)

    await prisma.userProfile.update({
      where: { userId },
      data: {
        xp: newTotalXp,
        level: newLevel,
      },
    })

    // Update streak
    const streakResult = await updateStreak(userId)

    // Check for new badges
    const earnedBadges = await checkBadges(userId, {
      streakCount: streakResult.newStreak,
      totalXp: newTotalXp,
      weekCompleted: payload.week,
      phaseId: payload.phaseId,
    })

    // Advance day
    await advanceDay(userId)

    return NextResponse.json({
      success: true,
      xp: {
        earned: xpResult.totalXp,
        setsXp: xpResult.setsXp,
        bonusXp: xpResult.bonusXp,
        total: newTotalXp,
        level: newLevel,
      },
      streak: streakResult,
      progressions: progressionResults.filter((r) => r.action !== 'hold'),
      badges: earnedBadges,
    })
  } catch (error) {
    console.error('Error saving session:', error)
    return NextResponse.json(
      { error: 'Failed to save session' },
      { status: 500 }
    )
  }
}

function getProgressionIndex(
  profile: {
    pullProgressionIndex: number
    pushProgressionIndex: number
    squatProgressionIndex: number
    hingeProgressionIndex: number
    coreAntiExtIndex: number
    coreFlexionIndex: number
  },
  family: string
): number {
  switch (family) {
    case 'pull':
      return profile.pullProgressionIndex
    case 'push':
      return profile.pushProgressionIndex
    case 'squat':
      return profile.squatProgressionIndex
    case 'hinge':
      return profile.hingeProgressionIndex
    case 'core_anti_extension':
      return profile.coreAntiExtIndex
    case 'core_flexion':
      return profile.coreFlexionIndex
    default:
      return 0
  }
}
