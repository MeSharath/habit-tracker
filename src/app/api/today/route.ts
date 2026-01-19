import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { resolveToday, UserProgramState } from '@/lib/program'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get user profile
    const profile = await prisma.userProfile.findUnique({
      where: { userId: session.user.id },
    })

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
    }

    // Create user state from profile
    const userState: UserProgramState = {
      currentPhaseId: profile.currentPhaseId,
      currentWeek: profile.currentWeek,
      currentDayOfWeek: profile.currentDayOfWeek,
      pullProgressionIndex: profile.pullProgressionIndex,
      pushProgressionIndex: profile.pushProgressionIndex,
      squatProgressionIndex: profile.squatProgressionIndex,
      hingeProgressionIndex: profile.hingeProgressionIndex,
      coreAntiExtIndex: profile.coreAntiExtIndex,
      coreFlexionIndex: profile.coreFlexionIndex,
    }

    // Resolve today's workout
    const workout = resolveToday(userState)

    if (!workout) {
      return NextResponse.json({ error: 'Could not resolve workout' }, { status: 500 })
    }

    return NextResponse.json({
      workout,
      profile: {
        xp: profile.xp,
        level: profile.level,
        streakCount: profile.streakCount,
        onboardingComplete: profile.onboardingComplete,
      },
    })
  } catch (error) {
    console.error('Error fetching today workout:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
