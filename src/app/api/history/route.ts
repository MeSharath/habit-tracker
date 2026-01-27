import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const searchParams = request.nextUrl.searchParams
    const page = parseInt(searchParams.get('page') || '1', 10)
    const limit = parseInt(searchParams.get('limit') || '10', 10)
    const skip = (page - 1) * limit

    // Get total count
    const totalCount = await prisma.workoutSession.count({
      where: { userId: user.id },
    })

    // Get paginated sessions
    const sessions = await prisma.workoutSession.findMany({
      where: { userId: user.id },
      orderBy: { date: 'desc' },
      skip,
      take: limit,
    })

    // Get aggregated stats
    const stats = await prisma.workoutSession.aggregate({
      where: { userId: user.id },
      _sum: { xpEarned: true },
      _count: { id: true },
    })

    // Parse payload for each session
    const sessionsWithDetails = sessions.map((s) => ({
      id: s.id,
      date: s.date,
      phaseId: s.phaseId,
      week: s.week,
      dayOfWeek: s.dayOfWeek,
      dayType: s.dayType,
      completed: s.completed,
      xpEarned: s.xpEarned,
      exercises: (typeof s.payload === 'string' ? JSON.parse(s.payload) : s.payload) as Array<{
        exerciseId: string
        family?: string
        sets: Array<{ reps?: number; time?: number; completed: boolean }>
        rir?: number
      }>,
    }))

    const totalPages = Math.ceil(totalCount / limit)

    return NextResponse.json({
      sessions: sessionsWithDetails,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages,
        hasMore: page < totalPages,
      },
      stats: {
        totalWorkouts: stats._count.id,
        totalXp: stats._sum.xpEarned || 0,
      },
    })
  } catch (error) {
    console.error('Error fetching history:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
