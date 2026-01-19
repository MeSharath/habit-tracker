import {
  Program,
  DayTemplate,
  ExerciseConfig,
  UserProgramState,
  ResolvedWorkout,
  ResolvedExercise,
  ResolvedWarmup,
  ResolvedStretch,
  ResolvedStrengthPair,
  ResolvedSkillBlock,
  WeekBasedValue,
} from './types'
import {
  loadProgram,
  getPhaseById,
  isDeloadWeek,
  getWarmupTemplate,
  getStretchTemplate,
  getExerciseFamily,
  getProgressionAtIndex,
  getExerciseById,
} from './loader'

// Get the week key for week-based values (e.g., "week_1_2", "week_3_4")
function getWeekKey(week: number, phaseWeeks: number[]): string {
  const weekInPhase = phaseWeeks.indexOf(week) + 1

  if (weekInPhase <= 2) return 'week_1_2'
  if (weekInPhase <= 4) return 'week_3_4'
  return 'week_3_4' // Default to later weeks
}

// Resolve a week-based value
function resolveWeekBasedValue<T>(
  value: WeekBasedValue<T> | undefined,
  week: number,
  phaseWeeks: number[],
  defaultValue: T
): T {
  if (value === undefined) return defaultValue
  if (typeof value !== 'object' || Array.isArray(value)) return value as T

  const weekKey = getWeekKey(week, phaseWeeks)
  const weekRecord = value as Record<string, T>

  // Try exact week match first
  const exactKey = `week_${week}`
  if (exactKey in weekRecord) return weekRecord[exactKey]

  // Try week range match
  if (weekKey in weekRecord) return weekRecord[weekKey]

  // Try individual week number
  const weekInPhase = phaseWeeks.indexOf(week) + 1
  if (String(weekInPhase) in weekRecord) return weekRecord[String(weekInPhase)]

  // Return first available value or default
  const keys = Object.keys(weekRecord)
  if (keys.length > 0) return weekRecord[keys[0]]

  return defaultValue
}

// Map family name to user's progression index
function getProgressionIndex(familyName: string, userState: UserProgramState): number {
  switch (familyName) {
    case 'pull':
      return userState.pullProgressionIndex
    case 'push':
      return userState.pushProgressionIndex
    case 'squat':
      return userState.squatProgressionIndex
    case 'hinge':
      return userState.hingeProgressionIndex
    case 'core_anti_extension':
      return userState.coreAntiExtIndex
    case 'core_flexion':
      return userState.coreFlexionIndex
    default:
      return 0
  }
}

// Resolve an exercise config to a concrete exercise
function resolveExercise(
  config: ExerciseConfig,
  userState: UserProgramState,
  week: number,
  phaseWeeks: number[],
  deloadMultiplier: number
): ResolvedExercise | null {
  const program = loadProgram()
  let exerciseId: string
  let exerciseName: string
  let exerciseType: 'reps' | 'time' | 'time_or_reps' = 'reps'
  let family: string | undefined

  // Determine the exercise to use
  if (config.id) {
    // Direct exercise ID specified
    const found = getExerciseById(config.id)
    if (!found) return null
    exerciseId = config.id
    exerciseName = found.exercise.name
    exerciseType = (found.exercise.type as 'reps' | 'time' | 'time_or_reps') || 'reps'
    family = found.family
  } else if (config.progression) {
    // Specific progression specified
    const found = getExerciseById(config.progression)
    if (!found) return null
    exerciseId = config.progression
    exerciseName = found.exercise.name
    exerciseType = (found.exercise.type as 'reps' | 'time' | 'time_or_reps') || 'reps'
    family = found.family
  } else if (config.variant) {
    // Variant specified - try to find it
    const familyName = config.family || ''
    const exerciseFamily = getExerciseFamily(familyName)

    if (exerciseFamily) {
      // Look for the variant in progressions
      const progression = exerciseFamily.progressions.find(
        (p) => p.id === config.variant || p.id.includes(config.variant!)
      )
      if (progression) {
        exerciseId = progression.id
        exerciseName = progression.name
        exerciseType = (progression.type as 'reps' | 'time' | 'time_or_reps') || 'reps'
        family = familyName
      } else {
        return null
      }
    } else {
      return null
    }
  } else if (config.family && config.progression_role === 'main') {
    // Use user's current progression for this family
    const familyName = config.family
    const progressionIndex = getProgressionIndex(familyName, userState)
    const progression = getProgressionAtIndex(familyName, progressionIndex)

    if (!progression) return null
    exerciseId = progression.id
    exerciseName = progression.name
    exerciseType = (progression.type as 'reps' | 'time' | 'time_or_reps') || 'reps'
    family = familyName
  } else if (config.family) {
    // Family specified but no progression_role - use first progression
    const familyName = config.family
    const exerciseFamily = getExerciseFamily(familyName)
    if (!exerciseFamily || !exerciseFamily.progressions.length) return null

    const progression = exerciseFamily.progressions[0]
    exerciseId = progression.id
    exerciseName = progression.name
    exerciseType = (progression.type as 'reps' | 'time' | 'time_or_reps') || 'reps'
    family = familyName
  } else {
    return null
  }

  // Resolve sets with deload multiplier
  let sets = resolveWeekBasedValue(config.sets, week, phaseWeeks, 3)
  if (deloadMultiplier < 1) {
    sets = Math.max(1, Math.round(sets * deloadMultiplier))
  }

  // Resolve reps
  let reps: [number, number] | undefined
  if (config.reps) {
    reps = Array.isArray(config.reps) ? config.reps : [config.reps, config.reps]
  } else if (config.reps_by_week) {
    const weekInPhase = phaseWeeks.indexOf(week) + 1
    const weekReps = config.reps_by_week[String(weekInPhase)]
    if (weekReps) {
      reps = Array.isArray(weekReps) ? weekReps : [weekReps, weekReps]
    }
  }

  // Resolve time
  let timeSec: number | [number, number] | undefined
  if (config.time_sec) {
    timeSec = resolveWeekBasedValue(config.time_sec, week, phaseWeeks, undefined as number | [number, number] | undefined)
  } else if (config.time_sec_by_week) {
    const weekInPhase = phaseWeeks.indexOf(week) + 1
    timeSec = config.time_sec_by_week[String(weekInPhase)]
  }

  // Determine type based on what's specified
  if (timeSec && !reps) {
    exerciseType = 'time'
  } else if (reps && !timeSec) {
    exerciseType = 'reps'
  }

  return {
    id: exerciseId,
    name: exerciseName,
    family,
    sets,
    reps,
    timeSec,
    eccentricSec: config.eccentric_sec,
    perSide: config.per_side,
    type: exerciseType,
    notes: config.note,
  }
}

// Resolve warmup template
function resolveWarmup(templateId: string): ResolvedWarmup | undefined {
  const template = getWarmupTemplate(templateId)
  if (!template) return undefined

  return {
    templateId,
    durationMin: template.duration_min,
    exercises: template.blocks.map((block) => ({
      id: block.id,
      name: block.name,
      timeEachSec: block.time_each_sec,
      timeSec: block.time_sec,
      reps: block.reps,
    })),
  }
}

// Resolve stretch template
function resolveStretch(templateId: string): ResolvedStretch | undefined {
  const template = getStretchTemplate(templateId)
  if (!template) return undefined

  return {
    templateId,
    durationMin: template.duration_min,
    exercises: template.blocks.map((block) => ({
      id: block.id,
      name: block.name,
      timeEachSec: block.time_each_sec,
      timeSec: block.time_sec,
      reps: block.reps,
    })),
  }
}

// Main function: resolve today's workout
export function resolveToday(userState: UserProgramState): ResolvedWorkout | null {
  const program = loadProgram()

  // Find the phase
  const phase = getPhaseById(userState.currentPhaseId)
  if (!phase) return null

  // Get the day template
  const dayKey = `day_${userState.currentDayOfWeek}`
  let dayTemplate = phase.weekly_template[dayKey]

  if (!dayTemplate) return null

  // Handle inherit_from
  if (dayTemplate.inherit_from) {
    const parentTemplate = phase.weekly_template[dayTemplate.inherit_from]
    if (parentTemplate) {
      dayTemplate = { ...parentTemplate, ...dayTemplate, inherit_from: undefined }
    }
  }

  // Check deload status
  const isDeload = isDeloadWeek(userState.currentWeek)
  const deloadMultiplier = isDeload ? 0.66 : 1

  const result: ResolvedWorkout = {
    phaseId: phase.id,
    phaseName: phase.name,
    week: userState.currentWeek,
    dayOfWeek: userState.currentDayOfWeek,
    dayType: dayTemplate.type,
    isDeload,
  }

  // Resolve warmup
  if (dayTemplate.warmup_template_id) {
    result.warmup = resolveWarmup(dayTemplate.warmup_template_id)
  }

  // Resolve strength pairs
  if (dayTemplate.strength_pairs) {
    result.strengthPairs = dayTemplate.strength_pairs.map((pair) => {
      const exercises: ResolvedExercise[] = []

      for (const key of ['pull', 'push', 'squat', 'hinge', 'core'] as const) {
        const config = pair[key]
        if (config) {
          const resolved = resolveExercise(config, userState, userState.currentWeek, phase.weeks, deloadMultiplier)
          if (resolved) exercises.push(resolved)
        }
      }

      return { pair: pair.pair, exercises }
    })
  }

  // Resolve strength blocks
  if (dayTemplate.strength_blocks) {
    result.strengthBlocks = dayTemplate.strength_blocks.map((block) => {
      const exercises: ResolvedExercise[] = []

      for (const key of ['pull', 'push', 'squat', 'hinge', 'core', 'negatives'] as const) {
        const config = block[key]
        if (config) {
          const resolved = resolveExercise(config, userState, userState.currentWeek, phase.weeks, deloadMultiplier)
          if (resolved) exercises.push(resolved)
        }
      }

      return { name: block.name, exercises, notes: block.logic }
    })
  }

  // Resolve core triplet
  if (dayTemplate.core_triplet) {
    result.coreTriplet = dayTemplate.core_triplet
      .map((config) => resolveExercise(config, userState, userState.currentWeek, phase.weeks, deloadMultiplier))
      .filter((e): e is ResolvedExercise => e !== null)
  }

  // Resolve core blocks
  if (dayTemplate.core_blocks) {
    result.coreBlocks = dayTemplate.core_blocks
      .map((config) => resolveExercise(config, userState, userState.currentWeek, phase.weeks, deloadMultiplier))
      .filter((e): e is ResolvedExercise => e !== null)
  }

  // Resolve skill blocks
  if (dayTemplate.skill_blocks) {
    result.skillBlocks = dayTemplate.skill_blocks.map((block) => ({
      name: block.name,
      exercises: block.exercises
        .map((config) => resolveExercise(
          { ...config, id: config.id },
          userState,
          userState.currentWeek,
          phase.weeks,
          1 // No deload for skill work
        ))
        .filter((e): e is ResolvedExercise => e !== null),
    }))
  }

  // Resolve stretch
  if (dayTemplate.stretch_template_id) {
    result.stretch = resolveStretch(dayTemplate.stretch_template_id)
  }

  // Activity (for recovery days)
  if (dayTemplate.activity) {
    result.activity = dayTemplate.activity
    result.activityDurationMin = dayTemplate.duration_min
  }

  // Notes
  if (dayTemplate.notes) {
    result.notes = dayTemplate.notes
  }

  return result
}

// Get all exercises in the workout for logging purposes
export function getWorkoutExercises(workout: ResolvedWorkout): ResolvedExercise[] {
  const exercises: ResolvedExercise[] = []

  if (workout.strengthPairs) {
    for (const pair of workout.strengthPairs) {
      exercises.push(...pair.exercises)
    }
  }

  if (workout.strengthBlocks) {
    for (const block of workout.strengthBlocks) {
      exercises.push(...block.exercises)
    }
  }

  if (workout.coreTriplet) {
    exercises.push(...workout.coreTriplet)
  }

  if (workout.coreBlocks) {
    exercises.push(...workout.coreBlocks)
  }

  if (workout.skillBlocks) {
    for (const block of workout.skillBlocks) {
      exercises.push(...block.exercises)
    }
  }

  return exercises
}
