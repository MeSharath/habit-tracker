// XP calculation
// 1 XP per completed set
// 5-10 XP daily completion bonus (based on difficulty)

export interface XpResult {
  setsXp: number
  bonusXp: number
  totalXp: number
}

export function calculateXp(
  completedSets: number,
  dayType: string
): XpResult {
  const setsXp = completedSets // 1 XP per set

  // Daily bonus based on day type
  let bonusXp = 5 // Base bonus
  if (dayType.includes('strength')) {
    bonusXp = 10 // Strength days get more bonus
  } else if (dayType.includes('skill') || dayType.includes('mobility')) {
    bonusXp = 7 // Skill/mobility days
  }

  return {
    setsXp,
    bonusXp,
    totalXp: setsXp + bonusXp,
  }
}

export function calculateLevel(totalXp: number): number {
  // 100 XP per level
  return Math.floor(totalXp / 100) + 1
}

export function getXpForLevel(level: number): { current: number; needed: number } {
  return {
    current: 0,
    needed: 100,
  }
}
