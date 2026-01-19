import { prisma } from '@/lib/prisma'
import { loadProgram, getExerciseFamily } from '@/lib/program/loader'

export interface ProgressionResult {
  family: string
  action: 'advance' | 'regress' | 'hold'
  currentIndex: number
  newIndex: number
  reason: string
}

// Check if user should advance or regress in a progression
export async function evaluateProgression(
  userId: string,
  family: string,
  currentIndex: number
): Promise<ProgressionResult> {
  const program = loadProgram()
  const repRange = program.program_meta.progression_rule.rep_range
  const upperBound = repRange[1] // 8
  const lowerBound = repRange[0] // 5

  // Get last 3 exposures for this family
  const exposures = await prisma.exerciseExposure.findMany({
    where: {
      userId,
      exerciseFamily: family,
    },
    orderBy: { date: 'desc' },
    take: 3,
  })

  if (exposures.length < 2) {
    return {
      family,
      action: 'hold',
      currentIndex,
      newIndex: currentIndex,
      reason: 'Not enough data yet',
    }
  }

  const familyData = getExerciseFamily(family)
  const maxIndex = familyData ? familyData.progressions.length - 1 : 0

  // Check for advancement: hit upper bound on all sets with RIR >= 2, twice consecutively
  const lastTwo = exposures.slice(0, 2)
  const bothAtMax = lastTwo.every(
    (e) => e.allSetsAtMax && e.maxReps >= upperBound && (e.rir === null || e.rir >= 2)
  )

  if (bothAtMax && currentIndex < maxIndex) {
    return {
      family,
      action: 'advance',
      currentIndex,
      newIndex: currentIndex + 1,
      reason: `Hit ${upperBound} reps with good form on 2 consecutive sessions`,
    }
  }

  // Check for regression: failed lower bound twice consecutively
  const bothBelowMin = lastTwo.every((e) => e.minReps < lowerBound)

  if (bothBelowMin && currentIndex > 0) {
    return {
      family,
      action: 'regress',
      currentIndex,
      newIndex: currentIndex - 1,
      reason: `Failed to reach ${lowerBound} reps on 2 consecutive sessions`,
    }
  }

  return {
    family,
    action: 'hold',
    currentIndex,
    newIndex: currentIndex,
    reason: 'Continuing at current level',
  }
}

// Record an exercise exposure for progression tracking
export async function recordExposure(
  userId: string,
  family: string,
  sets: { reps?: number; completed: boolean }[],
  rir?: number
) {
  const completedSets = sets.filter((s) => s.completed)
  if (completedSets.length === 0) return

  const reps = completedSets.map((s) => s.reps || 0)
  const minReps = Math.min(...reps)
  const maxReps = Math.max(...reps)
  const program = loadProgram()
  const upperBound = program.program_meta.progression_rule.rep_range[1]
  const allSetsAtMax = reps.every((r) => r >= upperBound)

  await prisma.exerciseExposure.create({
    data: {
      userId,
      exerciseFamily: family,
      date: new Date(),
      sets: completedSets.length,
      minReps,
      maxReps,
      allSetsAtMax,
      rir,
    },
  })
}
