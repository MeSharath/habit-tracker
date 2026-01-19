import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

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
    name: 'Halfway Hero',
    description: 'Complete Phase 3 (weeks 9-12)',
    conditionType: 'week_complete',
    conditionConfig: JSON.stringify({ week: 12 }),
    icon: '🌟',
  },
  {
    name: 'Advanced Athlete',
    description: 'Complete Phase 4 (weeks 13-16)',
    conditionType: 'week_complete',
    conditionConfig: JSON.stringify({ week: 16 }),
    icon: '🚀',
  },
  {
    name: 'Elite Tier',
    description: 'Complete Phase 5 (weeks 17-20)',
    conditionType: 'week_complete',
    conditionConfig: JSON.stringify({ week: 20 }),
    icon: '💎',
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
    name: 'XP Legend',
    description: 'Earn 5000 XP',
    conditionType: 'xp_milestone',
    conditionConfig: JSON.stringify({ xp: 5000 }),
    icon: '🌠',
  },
  {
    name: 'Program Graduate',
    description: 'Complete the entire 24-week program',
    conditionType: 'week_complete',
    conditionConfig: JSON.stringify({ week: 24 }),
    icon: '🎓',
  },
]

async function main() {
  console.log('Seeding badges...')

  for (const badge of badges) {
    await prisma.badge.upsert({
      where: { name: badge.name },
      update: badge,
      create: badge,
    })
    console.log(`  - ${badge.icon} ${badge.name}`)
  }

  console.log(`\nSeeded ${badges.length} badges successfully!`)
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
