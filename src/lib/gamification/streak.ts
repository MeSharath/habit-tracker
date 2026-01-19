import { prisma } from '@/lib/prisma'

export interface StreakResult {
  newStreak: number
  streakMaintained: boolean
  streakBroken: boolean
}

export async function updateStreak(userId: string): Promise<StreakResult> {
  const profile = await prisma.userProfile.findUnique({
    where: { userId },
  })

  if (!profile) {
    return { newStreak: 1, streakMaintained: false, streakBroken: false }
  }

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const lastCompleted = profile.lastCompletedDate
  let newStreak = profile.streakCount
  let streakMaintained = false
  let streakBroken = false

  if (lastCompleted) {
    const lastDate = new Date(lastCompleted)
    lastDate.setHours(0, 0, 0, 0)

    const diffDays = Math.floor((today.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24))

    if (diffDays === 0) {
      // Already completed today
      streakMaintained = true
    } else if (diffDays === 1) {
      // Consecutive day
      newStreak = profile.streakCount + 1
      streakMaintained = true
    } else {
      // Streak broken
      newStreak = 1
      streakBroken = true
    }
  } else {
    // First workout
    newStreak = 1
  }

  // Update profile
  await prisma.userProfile.update({
    where: { userId },
    data: {
      streakCount: newStreak,
      lastCompletedDate: today,
    },
  })

  return { newStreak, streakMaintained, streakBroken }
}
