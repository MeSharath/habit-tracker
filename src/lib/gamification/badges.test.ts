import { mockPrisma, resetPrismaMocks } from '@/test/mocks/prisma'
import { checkBadges } from './badges'
import { mockBadges } from '@/test/fixtures'

// Apply the mock
jest.mock('@/lib/prisma', () => ({
  prisma: mockPrisma,
}))

describe('Badge Logic', () => {
  beforeEach(() => {
    resetPrismaMocks()
  })

  describe('checkBadges', () => {
    it('awards streak badge when condition is met', async () => {
      mockPrisma.badge.findMany.mockResolvedValue([mockBadges[0]]) // First Quest badge (1 day streak)
      mockPrisma.userBadge.findMany.mockResolvedValue([]) // No badges earned yet
      mockPrisma.userBadge.create.mockResolvedValue({})

      const result = await checkBadges('user-123', {
        streakCount: 1,
        totalXp: 50,
        weekCompleted: 1,
        phaseId: 'phase_1',
      })

      expect(result).toHaveLength(1)
      expect(result[0].name).toBe('First Quest')
      expect(mockPrisma.userBadge.create).toHaveBeenCalledWith({
        data: {
          userId: 'user-123',
          badgeId: 'badge-1',
        },
      })
    })

    it('awards multiple badges when multiple conditions are met', async () => {
      mockPrisma.badge.findMany.mockResolvedValue([
        mockBadges[0], // First Quest (1 day)
        mockBadges[2], // Century Club (100 XP)
      ])
      mockPrisma.userBadge.findMany.mockResolvedValue([])
      mockPrisma.userBadge.create.mockResolvedValue({})

      const result = await checkBadges('user-123', {
        streakCount: 5,
        totalXp: 150,
        weekCompleted: 2,
        phaseId: 'phase_1',
      })

      expect(result).toHaveLength(2)
      expect(result.map((b) => b.name)).toContain('First Quest')
      expect(result.map((b) => b.name)).toContain('Century Club')
    })

    it('does not award already earned badges', async () => {
      mockPrisma.badge.findMany.mockResolvedValue([mockBadges[0]])
      mockPrisma.userBadge.findMany.mockResolvedValue([{ badgeId: 'badge-1' }]) // Already earned
      mockPrisma.userBadge.create.mockResolvedValue({})

      const result = await checkBadges('user-123', {
        streakCount: 1,
        totalXp: 50,
        weekCompleted: 1,
        phaseId: 'phase_1',
      })

      expect(result).toHaveLength(0)
      expect(mockPrisma.userBadge.create).not.toHaveBeenCalled()
    })

    it('does not award badge when condition is not met', async () => {
      mockPrisma.badge.findMany.mockResolvedValue([mockBadges[1]]) // Week Warrior (7 days)
      mockPrisma.userBadge.findMany.mockResolvedValue([])
      mockPrisma.userBadge.create.mockResolvedValue({})

      const result = await checkBadges('user-123', {
        streakCount: 5, // Only 5 days, need 7
        totalXp: 50,
        weekCompleted: 1,
        phaseId: 'phase_1',
      })

      expect(result).toHaveLength(0)
      expect(mockPrisma.userBadge.create).not.toHaveBeenCalled()
    })

    it('awards week_complete badge when week condition is met', async () => {
      const weekBadge = {
        id: 'badge-week',
        name: 'Foundation Complete',
        description: 'Complete Phase 1',
        conditionType: 'week_complete',
        conditionConfig: { week: 4 },
        icon: '🎯',
      }
      mockPrisma.badge.findMany.mockResolvedValue([weekBadge])
      mockPrisma.userBadge.findMany.mockResolvedValue([])
      mockPrisma.userBadge.create.mockResolvedValue({})

      const result = await checkBadges('user-123', {
        streakCount: 1,
        totalXp: 200,
        weekCompleted: 4,
        phaseId: 'phase_1',
      })

      expect(result).toHaveLength(1)
      expect(result[0].name).toBe('Foundation Complete')
    })

    it('awards first_pullup badge when completedPullup is true', async () => {
      const pullupBadge = {
        id: 'badge-pullup',
        name: 'First Pull-up!',
        description: 'Complete your first full pull-up',
        conditionType: 'first_pullup',
        conditionConfig: {},
        icon: '🏆',
      }
      mockPrisma.badge.findMany.mockResolvedValue([pullupBadge])
      mockPrisma.userBadge.findMany.mockResolvedValue([])
      mockPrisma.userBadge.create.mockResolvedValue({})

      const result = await checkBadges('user-123', {
        streakCount: 1,
        totalXp: 100,
        weekCompleted: 10,
        phaseId: 'phase_3',
        completedPullup: true,
      })

      expect(result).toHaveLength(1)
      expect(result[0].name).toBe('First Pull-up!')
    })

    it('handles conditionConfig as JSON string', async () => {
      const badgeWithStringConfig = {
        ...mockBadges[0],
        conditionConfig: JSON.stringify({ days: 1 }),
      }
      mockPrisma.badge.findMany.mockResolvedValue([badgeWithStringConfig])
      mockPrisma.userBadge.findMany.mockResolvedValue([])
      mockPrisma.userBadge.create.mockResolvedValue({})

      const result = await checkBadges('user-123', {
        streakCount: 1,
        totalXp: 50,
        weekCompleted: 1,
        phaseId: 'phase_1',
      })

      expect(result).toHaveLength(1)
    })
  })
})
