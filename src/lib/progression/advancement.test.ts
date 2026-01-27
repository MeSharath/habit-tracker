import { mockPrisma, resetPrismaMocks } from '@/test/mocks/prisma'
import { applyProgressionResults, advanceDay } from './advancement'
import { ProgressionResult } from './evaluator'

// Mock prisma
jest.mock('@/lib/prisma', () => ({
  prisma: mockPrisma,
}))

// Mock the program loader
jest.mock('@/lib/program/loader', () => ({
  loadProgram: () => ({
    program_meta: {
      duration_weeks: 24,
    },
  }),
  getPhaseById: (phaseId: string) => {
    const phases: Record<string, { id: string; weeks: number[] }> = {
      phase_1: { id: 'phase_1', weeks: [1, 2, 3, 4] },
      phase_2: { id: 'phase_2', weeks: [5, 6, 7, 8] },
      phase_6: { id: 'phase_6', weeks: [21, 22, 23, 24] },
    }
    return phases[phaseId]
  },
  getPhaseForWeek: (week: number) => {
    if (week <= 4) return { id: 'phase_1', weeks: [1, 2, 3, 4] }
    if (week <= 8) return { id: 'phase_2', weeks: [5, 6, 7, 8] }
    if (week <= 24) return { id: 'phase_6', weeks: [21, 22, 23, 24] }
    return null
  },
}))

describe('Progression Advancement', () => {
  beforeEach(() => {
    resetPrismaMocks()
  })

  describe('applyProgressionResults', () => {
    it('updates user profile with new progression indices', async () => {
      const results: ProgressionResult[] = [
        { family: 'pull', action: 'advance', currentIndex: 0, newIndex: 1, reason: 'test' },
        { family: 'push', action: 'advance', currentIndex: 1, newIndex: 2, reason: 'test' },
      ]
      mockPrisma.userProfile.update.mockResolvedValue({})

      await applyProgressionResults('user-123', results)

      expect(mockPrisma.userProfile.update).toHaveBeenCalledWith({
        where: { userId: 'user-123' },
        data: {
          pullProgressionIndex: 1,
          pushProgressionIndex: 2,
        },
      })
    })

    it('does not update when all results are hold', async () => {
      const results: ProgressionResult[] = [
        { family: 'pull', action: 'hold', currentIndex: 0, newIndex: 0, reason: 'test' },
        { family: 'push', action: 'hold', currentIndex: 1, newIndex: 1, reason: 'test' },
      ]

      await applyProgressionResults('user-123', results)

      expect(mockPrisma.userProfile.update).not.toHaveBeenCalled()
    })

    it('handles regress actions', async () => {
      const results: ProgressionResult[] = [
        { family: 'squat', action: 'regress', currentIndex: 2, newIndex: 1, reason: 'test' },
      ]
      mockPrisma.userProfile.update.mockResolvedValue({})

      await applyProgressionResults('user-123', results)

      expect(mockPrisma.userProfile.update).toHaveBeenCalledWith({
        where: { userId: 'user-123' },
        data: {
          squatProgressionIndex: 1,
        },
      })
    })

    it('handles all exercise families', async () => {
      const results: ProgressionResult[] = [
        { family: 'pull', action: 'advance', currentIndex: 0, newIndex: 1, reason: 'test' },
        { family: 'push', action: 'advance', currentIndex: 0, newIndex: 1, reason: 'test' },
        { family: 'squat', action: 'advance', currentIndex: 0, newIndex: 1, reason: 'test' },
        { family: 'hinge', action: 'advance', currentIndex: 0, newIndex: 1, reason: 'test' },
        { family: 'core_anti_extension', action: 'advance', currentIndex: 0, newIndex: 1, reason: 'test' },
        { family: 'core_flexion', action: 'advance', currentIndex: 0, newIndex: 1, reason: 'test' },
      ]
      mockPrisma.userProfile.update.mockResolvedValue({})

      await applyProgressionResults('user-123', results)

      expect(mockPrisma.userProfile.update).toHaveBeenCalledWith({
        where: { userId: 'user-123' },
        data: {
          pullProgressionIndex: 1,
          pushProgressionIndex: 1,
          squatProgressionIndex: 1,
          hingeProgressionIndex: 1,
          coreAntiExtIndex: 1,
          coreFlexionIndex: 1,
        },
      })
    })

    it('ignores unknown family names', async () => {
      const results: ProgressionResult[] = [
        { family: 'unknown', action: 'advance', currentIndex: 0, newIndex: 1, reason: 'test' },
      ]

      await applyProgressionResults('user-123', results)

      expect(mockPrisma.userProfile.update).not.toHaveBeenCalled()
    })
  })

  describe('advanceDay', () => {
    it('advances day within same week', async () => {
      mockPrisma.userProfile.findUnique.mockResolvedValue({
        userId: 'user-123',
        currentPhaseId: 'phase_1',
        currentWeek: 1,
        currentDayOfWeek: 3,
      })
      mockPrisma.userProfile.update.mockResolvedValue({})

      await advanceDay('user-123')

      expect(mockPrisma.userProfile.update).toHaveBeenCalledWith({
        where: { userId: 'user-123' },
        data: {
          currentDayOfWeek: 4,
          currentWeek: 1,
          currentPhaseId: 'phase_1',
        },
      })
    })

    it('advances to next week after day 7', async () => {
      mockPrisma.userProfile.findUnique.mockResolvedValue({
        userId: 'user-123',
        currentPhaseId: 'phase_1',
        currentWeek: 1,
        currentDayOfWeek: 7,
      })
      mockPrisma.userProfile.update.mockResolvedValue({})

      await advanceDay('user-123')

      expect(mockPrisma.userProfile.update).toHaveBeenCalledWith({
        where: { userId: 'user-123' },
        data: {
          currentDayOfWeek: 1,
          currentWeek: 2,
          currentPhaseId: 'phase_1',
        },
      })
    })

    it('advances to next phase when crossing phase boundary', async () => {
      mockPrisma.userProfile.findUnique.mockResolvedValue({
        userId: 'user-123',
        currentPhaseId: 'phase_1',
        currentWeek: 4,
        currentDayOfWeek: 7,
      })
      mockPrisma.userProfile.update.mockResolvedValue({})

      await advanceDay('user-123')

      expect(mockPrisma.userProfile.update).toHaveBeenCalledWith({
        where: { userId: 'user-123' },
        data: {
          currentDayOfWeek: 1,
          currentWeek: 5,
          currentPhaseId: 'phase_2',
        },
      })
    })

    it('stays at final state when completing the program', async () => {
      mockPrisma.userProfile.findUnique.mockResolvedValue({
        userId: 'user-123',
        currentPhaseId: 'phase_6',
        currentWeek: 24,
        currentDayOfWeek: 7,
      })
      mockPrisma.userProfile.update.mockResolvedValue({})

      await advanceDay('user-123')

      expect(mockPrisma.userProfile.update).toHaveBeenCalledWith({
        where: { userId: 'user-123' },
        data: {
          currentDayOfWeek: 7,
          currentWeek: 24,
          currentPhaseId: 'phase_6',
        },
      })
    })

    it('does nothing if profile not found', async () => {
      mockPrisma.userProfile.findUnique.mockResolvedValue(null)

      await advanceDay('user-123')

      expect(mockPrisma.userProfile.update).not.toHaveBeenCalled()
    })
  })
})
