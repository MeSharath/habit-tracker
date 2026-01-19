import { Program } from './types'
import programData from '@/data/sample-roadmap.json'

// Cache the loaded program
let cachedProgram: Program | null = null

export function loadProgram(): Program {
  if (cachedProgram) {
    return cachedProgram
  }

  cachedProgram = programData as unknown as Program
  return cachedProgram
}

export function getPhaseById(phaseId: string): Program['phases'][0] | undefined {
  const program = loadProgram()
  return program.phases.find((p) => p.id === phaseId)
}

export function getPhaseForWeek(week: number): Program['phases'][0] | undefined {
  const program = loadProgram()
  return program.phases.find((p) => p.weeks.includes(week))
}

export function isDeloadWeek(week: number): boolean {
  const program = loadProgram()
  return program.program_meta.progression_rule.deload_weeks.includes(week)
}

export function getExerciseFamily(familyName: string) {
  const program = loadProgram()
  return program.exercise_families[familyName]
}

export function getWarmupTemplate(templateId: string) {
  const program = loadProgram()
  return program.warmup_templates[templateId]
}

export function getStretchTemplate(templateId: string) {
  const program = loadProgram()
  return program.stretch_templates[templateId]
}

export function getExerciseById(exerciseId: string): { exercise: { id: string; name: string; type?: string }; family?: string } | null {
  const program = loadProgram()

  for (const [familyName, family] of Object.entries(program.exercise_families)) {
    // Check progressions
    const progression = family.progressions.find((p) => p.id === exerciseId)
    if (progression) {
      return { exercise: progression, family: familyName }
    }

    // Check auxiliary
    if (family.auxiliary) {
      const aux = family.auxiliary.find((a) => a.id === exerciseId)
      if (aux) {
        return { exercise: aux, family: familyName }
      }
    }
  }

  return null
}

export function getProgressionAtIndex(familyName: string, index: number) {
  const family = getExerciseFamily(familyName)
  if (!family) return null

  // Clamp index to valid range
  const clampedIndex = Math.max(0, Math.min(index, family.progressions.length - 1))
  return family.progressions[clampedIndex]
}
