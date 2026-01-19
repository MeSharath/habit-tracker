import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const profile = await prisma.userProfile.findUnique({
      where: { userId: session.user.id },
    })

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
    }

    // Get badges
    const userBadges = await prisma.userBadge.findMany({
      where: { userId: session.user.id },
      include: { badge: true },
      orderBy: { earnedAt: 'desc' },
    })

    // Get recent sessions
    const sessions = await prisma.workoutSession.findMany({
      where: { userId: session.user.id },
      orderBy: { date: 'desc' },
      take: 7,
    })

    // Get total sessions count
    const totalSessions = await prisma.workoutSession.count({
      where: { userId: session.user.id },
    })

    return NextResponse.json({
      profile: {
        ...profile,
        equipment: JSON.parse(profile.equipment),
      },
      badges: userBadges.map((ub) => ({
        ...ub.badge,
        earnedAt: ub.earnedAt,
      })),
      recentSessions: sessions,
      totalSessions,
    })
  } catch (error) {
    console.error('Error fetching profile:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const updates = await request.json()

    // Prepare data for update
    const data: Record<string, unknown> = {}

    if (updates.equipment !== undefined) {
      data.equipment = JSON.stringify(updates.equipment)
    }

    if (updates.onboardingComplete !== undefined) {
      data.onboardingComplete = updates.onboardingComplete
    }

    if (updates.baselineTests !== undefined) {
      data.baselineTests = JSON.stringify(updates.baselineTests)
    }

    const profile = await prisma.userProfile.update({
      where: { userId: session.user.id },
      data,
    })

    return NextResponse.json({ profile })
  } catch (error) {
    console.error('Error updating profile:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
