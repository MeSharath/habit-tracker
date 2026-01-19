// Program data types based on sample-roadmap.json structure

export interface ProgramMeta {
  name: string
  duration_weeks: number
  sessions_per_week: number
  description: string
  progression_rule: {
    sets: number
    rep_range: [number, number]
    advance_condition: string
    regress_condition: string
    deload_weeks: number[]
  }
}

export interface ExerciseProgression {
  id: string
  name: string
  description?: string
  type?: 'reps' | 'time' | 'time_or_reps'
}

export interface AuxiliaryExercise {
  id: string
  name: string
  type: 'reps' | 'time'
}

export interface ExerciseFamily {
  progressions: ExerciseProgression[]
  auxiliary?: AuxiliaryExercise[]
}

export interface WarmupBlock {
  id: string
  name: string
  time_each_sec?: number
  time_sec?: number
  reps?: number
}

export interface WarmupTemplate {
  duration_min: [number, number]
  blocks: WarmupBlock[]
}

export interface StretchBlock {
  id: string
  name: string
  time_each_sec?: number
  time_sec?: number
  reps?: number
}

export interface StretchTemplate {
  duration_min: [number, number]
  blocks: StretchBlock[]
}

// Week-based value can be a number, an object with week ranges, or by individual week
export type WeekBasedValue<T> = T | Record<string, T>

export interface ExerciseConfig {
  family?: string
  id?: string
  progression_role?: 'main'
  progression?: string
  variant?: string
  sets?: WeekBasedValue<number>
  reps?: [number, number] | number
  reps_by_week?: Record<string, number | [number, number]>
  time_sec?: WeekBasedValue<number> | [number, number]
  time_sec_by_week?: Record<string, number | [number, number]>
  eccentric_sec?: [number, number]
  per_side?: boolean
  context?: string
  note?: string
  target_total_reps?: [number, number]
}

export interface StrengthPair {
  pair: number
  pull?: ExerciseConfig
  push?: ExerciseConfig
  squat?: ExerciseConfig
  hinge?: ExerciseConfig
  core?: ExerciseConfig
}

export interface SkillBlockExercise extends ExerciseConfig {
  id?: string
}

export interface SkillBlock {
  name: string
  exercises: SkillBlockExercise[]
}

export interface StrengthBlock {
  name: string
  pull?: ExerciseConfig
  push?: ExerciseConfig
  squat?: ExerciseConfig
  hinge?: ExerciseConfig
  core?: ExerciseConfig
  negatives?: ExerciseConfig
  logic?: string
}

export interface DayTemplate {
  type: string
  warmup_template_id?: string
  strength_pairs?: StrengthPair[]
  strength_blocks?: StrengthBlock[]
  core_triplet?: ExerciseConfig[]
  core_blocks?: ExerciseConfig[]
  skill_blocks?: SkillBlock[]
  stretch_template_id?: string
  inherit_from?: string
  notes?: string
  activity?: string
  duration_min?: [number, number]
  additional?: Record<string, string>
  behavior?: Record<string, string>
}

export interface WeeklyTemplate {
  [day: string]: DayTemplate
}

export interface Phase {
  id: string
  name: string
  weeks: number[]
  pull_start_progression?: string
  push_start_progression?: string
  squat_start_progression?: string
  hinge_start_progression?: string
  core_start_progressions?: {
    anti_extension?: string
    flexion?: string
  }
  weekly_template: WeeklyTemplate
  deload_week_behavior?: {
    week: number
    sets_multiplier: number
    notes: string
  }
}

export interface Program {
  program_meta: ProgramMeta
  exercise_families: Record<string, ExerciseFamily>
  warmup_templates: Record<string, WarmupTemplate>
  stretch_templates: Record<string, StretchTemplate>
  phases: Phase[]
}

// Resolved workout types (what the user sees)

export interface ResolvedExercise {
  id: string
  name: string
  family?: string
  sets: number
  reps?: [number, number]
  timeSec?: number | [number, number]
  eccentricSec?: [number, number]
  perSide?: boolean
  type: 'reps' | 'time' | 'time_or_reps'
  notes?: string
}

export interface ResolvedWarmup {
  templateId: string
  templateName?: string
  durationMin: [number, number]
  exercises: {
    id: string
    name: string
    timeEachSec?: number
    timeSec?: number
    reps?: number
  }[]
}

export interface ResolvedStretch {
  templateId: string
  templateName?: string
  durationMin: [number, number]
  exercises: {
    id: string
    name: string
    timeEachSec?: number
    timeSec?: number
    reps?: number
  }[]
}

export interface ResolvedStrengthPair {
  pair: number
  exercises: ResolvedExercise[]
}

export interface ResolvedSkillBlock {
  name: string
  exercises: ResolvedExercise[]
}

export interface ResolvedStrengthBlock {
  name: string
  exercises: ResolvedExercise[]
  notes?: string
}

export interface ResolvedWorkout {
  phaseId: string
  phaseName: string
  week: number
  dayOfWeek: number
  dayType: string
  isDeload: boolean
  warmup?: ResolvedWarmup
  strengthPairs?: ResolvedStrengthPair[]
  strengthBlocks?: ResolvedStrengthBlock[]
  coreTriplet?: ResolvedExercise[]
  coreBlocks?: ResolvedExercise[]
  skillBlocks?: ResolvedSkillBlock[]
  stretch?: ResolvedStretch
  activity?: string
  activityDurationMin?: [number, number]
  notes?: string
}

// Form tips and media for exercises
export interface ExerciseFormTips {
  tips: string[]
  avoid?: string[]
  media?: {
    type: 'youtube' | 'gif' | 'image'
    url: string
    thumbnail?: string
  }
}

// User state for program position
export interface UserProgramState {
  currentPhaseId: string
  currentWeek: number
  currentDayOfWeek: number
  pullProgressionIndex: number
  pushProgressionIndex: number
  squatProgressionIndex: number
  hingeProgressionIndex: number
  coreAntiExtIndex: number
  coreFlexionIndex: number
}
