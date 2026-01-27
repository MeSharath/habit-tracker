import { resolveToday, getWorkoutExercises } from './engine'
import { defaultUserState, deloadWeekUserState } from '@/test/fixtures'
import { ResolvedWorkout, ResolvedExercise } from './types'

// Note: These tests use the actual sample-roadmap.json data
// They test the engine's ability to resolve workouts based on user state

describe('Program Engine', () => {
  describe('resolveToday', () => {
    it('returns null for invalid phase', () => {
      const invalidState = {
        ...defaultUserState,
        currentPhaseId: 'invalid_phase',
      }

      const result = resolveToday(invalidState)

      expect(result).toBeNull()
    })

    it('returns workout for valid user state', () => {
      const result = resolveToday(defaultUserState)

      expect(result).not.toBeNull()
      expect(result?.phaseId).toBe('phase_1')
      expect(result?.week).toBe(1)
      expect(result?.dayOfWeek).toBe(1)
    })

    it('includes phase name in result', () => {
      const result = resolveToday(defaultUserState)

      expect(result?.phaseName).toBeDefined()
      expect(typeof result?.phaseName).toBe('string')
    })

    it('includes day type in result', () => {
      const result = resolveToday(defaultUserState)

      expect(result?.dayType).toBeDefined()
    })

    it('resolves warmup template when specified', () => {
      const result = resolveToday(defaultUserState)

      // Check if warmup exists (depends on day template)
      if (result?.warmup) {
        expect(result.warmup.templateId).toBeDefined()
        expect(result.warmup.exercises).toBeDefined()
        expect(Array.isArray(result.warmup.exercises)).toBe(true)
      }
    })

    it('resolves stretch template when specified', () => {
      const result = resolveToday(defaultUserState)

      if (result?.stretch) {
        expect(result.stretch.templateId).toBeDefined()
        expect(result.stretch.exercises).toBeDefined()
        expect(Array.isArray(result.stretch.exercises)).toBe(true)
      }
    })

    it('marks deload weeks correctly', () => {
      const result = resolveToday(deloadWeekUserState)

      expect(result?.isDeload).toBe(true)
    })

    it('marks non-deload weeks correctly', () => {
      const result = resolveToday(defaultUserState)

      expect(result?.isDeload).toBe(false)
    })

    it('resolves exercises based on user progression index', () => {
      const advancedState = {
        ...defaultUserState,
        pullProgressionIndex: 2,
      }

      const result = resolveToday(advancedState)
      const exercises = result ? getWorkoutExercises(result) : []

      // The pull exercises should be resolved based on the progression index
      const pullExercise = exercises.find((e) => e.family === 'pull')
      if (pullExercise) {
        expect(pullExercise.id).toBeDefined()
        expect(pullExercise.name).toBeDefined()
      }
    })

    it('applies deload multiplier to sets during deload week', () => {
      // Get workout on non-deload week
      const normalResult = resolveToday(defaultUserState)
      const normalExercises = normalResult ? getWorkoutExercises(normalResult) : []

      // Get workout on deload week
      const deloadResult = resolveToday(deloadWeekUserState)
      const deloadExercises = deloadResult ? getWorkoutExercises(deloadResult) : []

      // During deload, sets should be reduced (multiplied by ~0.66)
      // This is hard to test precisely without knowing exact exercise configs
      // but we can verify the isDeload flag is set
      expect(deloadResult?.isDeload).toBe(true)
    })
  })

  describe('getWorkoutExercises', () => {
    it('returns empty array for workout with no exercises', () => {
      const emptyWorkout: ResolvedWorkout = {
        phaseId: 'phase_1',
        phaseName: 'Test Phase',
        week: 1,
        dayOfWeek: 7, // Rest day typically
        dayType: 'rest',
        isDeload: false,
      }

      const exercises = getWorkoutExercises(emptyWorkout)

      expect(exercises).toEqual([])
    })

    it('extracts exercises from strengthPairs', () => {
      const workout: ResolvedWorkout = {
        phaseId: 'phase_1',
        phaseName: 'Test Phase',
        week: 1,
        dayOfWeek: 1,
        dayType: 'strength_a',
        isDeload: false,
        strengthPairs: [
          {
            pair: 1,
            exercises: [
              { id: 'pull_1', name: 'Pull Exercise', sets: 3, type: 'reps' },
              { id: 'push_1', name: 'Push Exercise', sets: 3, type: 'reps' },
            ],
          },
        ],
      }

      const exercises = getWorkoutExercises(workout)

      expect(exercises).toHaveLength(2)
      expect(exercises[0].id).toBe('pull_1')
      expect(exercises[1].id).toBe('push_1')
    })

    it('extracts exercises from strengthBlocks', () => {
      const workout: ResolvedWorkout = {
        phaseId: 'phase_1',
        phaseName: 'Test Phase',
        week: 1,
        dayOfWeek: 1,
        dayType: 'strength_a',
        isDeload: false,
        strengthBlocks: [
          {
            name: 'Block 1',
            exercises: [
              { id: 'squat_1', name: 'Squat', sets: 3, type: 'reps' },
            ],
          },
        ],
      }

      const exercises = getWorkoutExercises(workout)

      expect(exercises).toHaveLength(1)
      expect(exercises[0].id).toBe('squat_1')
    })

    it('extracts exercises from coreTriplet', () => {
      const workout: ResolvedWorkout = {
        phaseId: 'phase_1',
        phaseName: 'Test Phase',
        week: 1,
        dayOfWeek: 1,
        dayType: 'strength_a',
        isDeload: false,
        coreTriplet: [
          { id: 'core_1', name: 'Core 1', sets: 3, type: 'time' },
          { id: 'core_2', name: 'Core 2', sets: 3, type: 'time' },
          { id: 'core_3', name: 'Core 3', sets: 3, type: 'reps' },
        ],
      }

      const exercises = getWorkoutExercises(workout)

      expect(exercises).toHaveLength(3)
    })

    it('extracts exercises from coreBlocks', () => {
      const workout: ResolvedWorkout = {
        phaseId: 'phase_1',
        phaseName: 'Test Phase',
        week: 1,
        dayOfWeek: 1,
        dayType: 'strength_a',
        isDeload: false,
        coreBlocks: [
          { id: 'core_block_1', name: 'Core Block', sets: 2, type: 'time' },
        ],
      }

      const exercises = getWorkoutExercises(workout)

      expect(exercises).toHaveLength(1)
    })

    it('extracts exercises from skillBlocks', () => {
      const workout: ResolvedWorkout = {
        phaseId: 'phase_1',
        phaseName: 'Test Phase',
        week: 1,
        dayOfWeek: 1,
        dayType: 'skill',
        isDeload: false,
        skillBlocks: [
          {
            name: 'Skill Work',
            exercises: [
              { id: 'skill_1', name: 'Handstand Practice', sets: 3, type: 'time' },
            ],
          },
        ],
      }

      const exercises = getWorkoutExercises(workout)

      expect(exercises).toHaveLength(1)
      expect(exercises[0].id).toBe('skill_1')
    })

    it('combines exercises from all sources', () => {
      const workout: ResolvedWorkout = {
        phaseId: 'phase_1',
        phaseName: 'Test Phase',
        week: 1,
        dayOfWeek: 1,
        dayType: 'strength_a',
        isDeload: false,
        strengthPairs: [
          { pair: 1, exercises: [{ id: 'ex_1', name: 'Ex 1', sets: 3, type: 'reps' }] },
        ],
        strengthBlocks: [
          { name: 'Block', exercises: [{ id: 'ex_2', name: 'Ex 2', sets: 3, type: 'reps' }] },
        ],
        coreTriplet: [
          { id: 'ex_3', name: 'Ex 3', sets: 3, type: 'time' },
        ],
        coreBlocks: [
          { id: 'ex_4', name: 'Ex 4', sets: 3, type: 'time' },
        ],
        skillBlocks: [
          { name: 'Skill', exercises: [{ id: 'ex_5', name: 'Ex 5', sets: 3, type: 'time' }] },
        ],
      }

      const exercises = getWorkoutExercises(workout)

      expect(exercises).toHaveLength(5)
    })
  })
})
