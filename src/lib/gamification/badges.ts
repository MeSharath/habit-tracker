import { prisma } from '@/lib/prisma'

export interface BadgeCondition {
  type: string
  config: Record<string, unknown>
}

export interface EarnedBadge {
  id: string
  name: string
  description: string
}

// Check and award any newly earned badges
export async function checkBadges(
  userId: string,
  context: {
    streakCount: number
    totalXp: number
    weekCompleted: number
    phaseId: string
    completedPullup?: boolean
  }
): Promise<EarnedBadge[]> {
  const earnedBadges: EarnedBadge[] = []

  // Get all badges
  const allBadges = await prisma.badge.findMany()

  // Get user's already earned badges
  const userBadges = await prisma.userBadge.findMany({
    where: { userId },
    select: { badgeId: true },
  })
  const earnedBadgeIds = new Set(userBadges.map((ub) => ub.badgeId))

  for (const badge of allBadges) {
    if (earnedBadgeIds.has(badge.id)) continue

    const condition = JSON.parse(badge.conditionConfig) as Record<string, unknown>
    let earned = false

    switch (badge.conditionType) {
      case 'streak':
        earned = context.streakCount >= (condition.days as number)
        break
      case 'week_complete':
        earned = context.weekCompleted >= (condition.week as number)
        break
      case 'phase_complete':
        earned = context.phaseId === condition.phaseId
        break
      case 'first_pullup':
        earned = context.completedPullup === true
        break
      case 'xp_milestone':
        earned = context.totalXp >= (condition.xp as number)
        break
      default:
        break
    }

    if (earned) {
      await prisma.userBadge.create({
        data: {
          userId,
          badgeId: badge.id,
        },
      })
      earnedBadges.push({
        id: badge.id,
        name: badge.name,
        description: badge.description,
      })
    }
  }

  return earnedBadges
}

// Seed default badges
export async function seedBadges() {
  const badges = [
    {
      name: 'First Quest',
      description: 'Complete your first workout',
      conditionType: 'streak',
      conditionConfig: JSON.stringify({ days: 1 }),
      icon: '🏅',
    },
    {
      name: 'Week Warrior',
      description: 'Complete 7 days in a row',
      conditionType: 'streak',
      conditionConfig: JSON.stringify({ days: 7 }),
      icon: '🔥',
    },
    {
      name: 'Month Master',
      description: 'Complete 30 days in a row',
      conditionType: 'streak',
      conditionConfig: JSON.stringify({ days: 30 }),
      icon: '👑',
    },
    {
      name: 'Foundation Complete',
      description: 'Complete Phase 1 (weeks 1-4)',
      conditionType: 'week_complete',
      conditionConfig: JSON.stringify({ week: 4 }),
      icon: '🎯',
    },
    {
      name: 'Building Strength',
      description: 'Complete Phase 2 (weeks 5-8)',
      conditionType: 'week_complete',
      conditionConfig: JSON.stringify({ week: 8 }),
      icon: '💪',
    },
    {
      name: 'First Pull-up!',
      description: 'Complete your first full pull-up',
      conditionType: 'first_pullup',
      conditionConfig: JSON.stringify({}),
      icon: '🏆',
    },
    {
      name: 'Century Club',
      description: 'Earn 100 XP',
      conditionType: 'xp_milestone',
      conditionConfig: JSON.stringify({ xp: 100 }),
      icon: '💯',
    },
    {
      name: 'XP Champion',
      description: 'Earn 1000 XP',
      conditionType: 'xp_milestone',
      conditionConfig: JSON.stringify({ xp: 1000 }),
      icon: '⭐',
    },
    {
      name: 'Program Graduate',
      description: 'Complete the entire 24-week program',
      conditionType: 'week_complete',
      conditionConfig: JSON.stringify({ week: 24 }),
      icon: '🎓',
    },
  ]

  for (const badge of badges) {
    await prisma.badge.upsert({
      where: { name: badge.name },
      update: badge,
      create: badge,
    })
  }
}
