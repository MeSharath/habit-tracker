import { prisma } from '@/lib/prisma'
import { loadProgram, getPhaseById, getPhaseForWeek } from '@/lib/program/loader'
import { ProgressionResult } from './evaluator'

// Apply progression changes to user profile
export async function applyProgressionResults(
  userId: string,
  results: ProgressionResult[]
) {
  const updates: Record<string, number> = {}

  for (const result of results) {
    if (result.action !== 'hold') {
      const fieldName = getProgressionFieldName(result.family)
      if (fieldName) {
        updates[fieldName] = result.newIndex
      }
    }
  }

  if (Object.keys(updates).length > 0) {
    await prisma.userProfile.update({
      where: { userId },
      data: updates,
    })
  }
}

function getProgressionFieldName(family: string): string | null {
  switch (family) {
    case 'pull':
      return 'pullProgressionIndex'
    case 'push':
      return 'pushProgressionIndex'
    case 'squat':
      return 'squatProgressionIndex'
    case 'hinge':
      return 'hingeProgressionIndex'
    case 'core_anti_extension':
      return 'coreAntiExtIndex'
    case 'core_flexion':
      return 'coreFlexionIndex'
    default:
      return null
  }
}

// Advance day/week/phase after completing a workout
export async function advanceDay(userId: string) {
  const profile = await prisma.userProfile.findUnique({
    where: { userId },
  })

  if (!profile) return

  const program = loadProgram()
  const currentPhase = getPhaseById(profile.currentPhaseId)
  if (!currentPhase) return

  let newDay = profile.currentDayOfWeek + 1
  let newWeek = profile.currentWeek
  let newPhaseId = profile.currentPhaseId

  // If we've completed day 7, advance to next week
  if (newDay > 7) {
    newDay = 1
    newWeek = profile.currentWeek + 1

    // Check if we need to advance to next phase
    const nextPhase = getPhaseForWeek(newWeek)

    if (nextPhase && nextPhase.id !== profile.currentPhaseId) {
      newPhaseId = nextPhase.id
    }

    // Check if we've completed the program
    if (newWeek > program.program_meta.duration_weeks) {
      // Stay at final state (could trigger completion badge here)
      newWeek = program.program_meta.duration_weeks
      newDay = 7
    }
  }

  await prisma.userProfile.update({
    where: { userId },
    data: {
      currentDayOfWeek: newDay,
      currentWeek: newWeek,
      currentPhaseId: newPhaseId,
    },
  })
}
