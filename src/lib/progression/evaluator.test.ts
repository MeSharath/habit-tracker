import { mockPrisma, resetPrismaMocks } from '@/test/mocks/prisma'
import { evaluateProgression, recordExposure } from './evaluator'

// Mock prisma
jest.mock('@/lib/prisma', () => ({
  prisma: mockPrisma,
}))

// Mock the program loader
jest.mock('@/lib/program/loader', () => ({
  loadProgram: () => ({
    program_meta: {
      progression_rule: {
        rep_range: [5, 8],
        consecutive_sessions: 2,
        rir_threshold: 2,
      },
    },
  }),
  getExerciseFamily: (family: string) => ({
    progressions: [
      { id: `${family}_1`, name: `${family} Level 1` },
      { id: `${family}_2`, name: `${family} Level 2` },
      { id: `${family}_3`, name: `${family} Level 3` },
    ],
  }),
}))

describe('Progression Evaluator', () => {
  beforeEach(() => {
    resetPrismaMocks()
  })

  describe('evaluateProgression', () => {
    it('holds when not enough data (less than 2 exposures)', async () => {
      mockPrisma.exerciseExposure.findMany.mockResolvedValue([
        { id: 'exp-1', allSetsAtMax: true, maxReps: 8, rir: 2 },
      ])

      const result = await evaluateProgression('user-123', 'pull', 0)

      expect(result.action).toBe('hold')
      expect(result.reason).toBe('Not enough data yet')
      expect(result.newIndex).toBe(0)
    })

    it('advances when hit max reps with good RIR twice consecutively', async () => {
      mockPrisma.exerciseExposure.findMany.mockResolvedValue([
        { id: 'exp-1', allSetsAtMax: true, maxReps: 8, minReps: 8, rir: 2 },
        { id: 'exp-2', allSetsAtMax: true, maxReps: 8, minReps: 8, rir: 3 },
      ])

      const result = await evaluateProgression('user-123', 'pull', 0)

      expect(result.action).toBe('advance')
      expect(result.newIndex).toBe(1)
      expect(result.reason).toContain('8 reps')
    })

    it('does not advance when already at max progression', async () => {
      mockPrisma.exerciseExposure.findMany.mockResolvedValue([
        { id: 'exp-1', allSetsAtMax: true, maxReps: 8, minReps: 8, rir: 2 },
        { id: 'exp-2', allSetsAtMax: true, maxReps: 8, minReps: 8, rir: 3 },
      ])

      const result = await evaluateProgression('user-123', 'pull', 2) // Already at index 2 (max)

      expect(result.action).toBe('hold')
      expect(result.newIndex).toBe(2)
    })

    it('does not advance when RIR is too low', async () => {
      mockPrisma.exerciseExposure.findMany.mockResolvedValue([
        { id: 'exp-1', allSetsAtMax: true, maxReps: 8, minReps: 8, rir: 1 }, // RIR < 2
        { id: 'exp-2', allSetsAtMax: true, maxReps: 8, minReps: 8, rir: 2 },
      ])

      const result = await evaluateProgression('user-123', 'pull', 0)

      expect(result.action).toBe('hold')
    })

    it('regresses when failed lower bound twice consecutively', async () => {
      mockPrisma.exerciseExposure.findMany.mockResolvedValue([
        { id: 'exp-1', allSetsAtMax: false, maxReps: 4, minReps: 3, rir: null },
        { id: 'exp-2', allSetsAtMax: false, maxReps: 4, minReps: 4, rir: null },
      ])

      const result = await evaluateProgression('user-123', 'pull', 1)

      expect(result.action).toBe('regress')
      expect(result.newIndex).toBe(0)
      expect(result.reason).toContain('5 reps')
    })

    it('does not regress when already at level 0', async () => {
      mockPrisma.exerciseExposure.findMany.mockResolvedValue([
        { id: 'exp-1', allSetsAtMax: false, maxReps: 4, minReps: 3, rir: null },
        { id: 'exp-2', allSetsAtMax: false, maxReps: 4, minReps: 4, rir: null },
      ])

      const result = await evaluateProgression('user-123', 'pull', 0)

      expect(result.action).toBe('hold')
      expect(result.newIndex).toBe(0)
    })

    it('holds when performance is mixed', async () => {
      mockPrisma.exerciseExposure.findMany.mockResolvedValue([
        { id: 'exp-1', allSetsAtMax: true, maxReps: 8, minReps: 8, rir: 2 },
        { id: 'exp-2', allSetsAtMax: false, maxReps: 7, minReps: 6, rir: 2 },
      ])

      const result = await evaluateProgression('user-123', 'pull', 0)

      expect(result.action).toBe('hold')
      expect(result.reason).toBe('Continuing at current level')
    })

    it('advances with null RIR (assumes sufficient reserve)', async () => {
      mockPrisma.exerciseExposure.findMany.mockResolvedValue([
        { id: 'exp-1', allSetsAtMax: true, maxReps: 8, minReps: 8, rir: null },
        { id: 'exp-2', allSetsAtMax: true, maxReps: 8, minReps: 8, rir: null },
      ])

      const result = await evaluateProgression('user-123', 'pull', 0)

      expect(result.action).toBe('advance')
    })
  })

  describe('recordExposure', () => {
    it('records exposure with calculated stats', async () => {
      mockPrisma.exerciseExposure.create.mockResolvedValue({})

      await recordExposure('user-123', 'pull', [
        { reps: 8, completed: true },
        { reps: 7, completed: true },
        { reps: 6, completed: true },
      ], 2)

      expect(mockPrisma.exerciseExposure.create).toHaveBeenCalledWith({
        data: {
          userId: 'user-123',
          exerciseFamily: 'pull',
          date: expect.any(Date),
          sets: 3,
          minReps: 6,
          maxReps: 8,
          allSetsAtMax: false, // Not all sets hit 8
          rir: 2,
        },
      })
    })

    it('does not record if no sets completed', async () => {
      await recordExposure('user-123', 'pull', [
        { reps: 5, completed: false },
        { reps: 0, completed: false },
      ])

      expect(mockPrisma.exerciseExposure.create).not.toHaveBeenCalled()
    })

    it('only counts completed sets', async () => {
      mockPrisma.exerciseExposure.create.mockResolvedValue({})

      await recordExposure('user-123', 'push', [
        { reps: 8, completed: true },
        { reps: 8, completed: true },
        { reps: 0, completed: false }, // Not completed
      ])

      expect(mockPrisma.exerciseExposure.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          sets: 2, // Only 2 completed
          minReps: 8,
          maxReps: 8,
          allSetsAtMax: true,
        }),
      })
    })

    it('sets allSetsAtMax true when all completed sets hit 8', async () => {
      mockPrisma.exerciseExposure.create.mockResolvedValue({})

      await recordExposure('user-123', 'squat', [
        { reps: 8, completed: true },
        { reps: 8, completed: true },
        { reps: 8, completed: true },
      ])

      expect(mockPrisma.exerciseExposure.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          allSetsAtMax: true,
        }),
      })
    })
  })
})
