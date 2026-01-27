import { mockPrisma, resetPrismaMocks } from '@/test/mocks/prisma'
import { updateStreak } from './streak'

// Apply the mock
jest.mock('@/lib/prisma', () => ({
  prisma: mockPrisma,
}))

describe('Streak Logic', () => {
  beforeEach(() => {
    resetPrismaMocks()
    // Mock Date to have consistent test behavior
    jest.useFakeTimers()
    jest.setSystemTime(new Date('2025-01-21T12:00:00Z'))
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  describe('updateStreak', () => {
    it('returns streak of 1 for user with no profile', async () => {
      mockPrisma.userProfile.findUnique.mockResolvedValue(null)

      const result = await updateStreak('user-123')

      expect(result.newStreak).toBe(1)
      expect(result.streakMaintained).toBe(false)
      expect(result.streakBroken).toBe(false)
    })

    it('maintains streak when completing on consecutive day', async () => {
      mockPrisma.userProfile.findUnique.mockResolvedValue({
        id: 'profile-1',
        userId: 'user-123',
        streakCount: 5,
        lastCompletedDate: new Date('2025-01-20'), // Yesterday
      })
      mockPrisma.userProfile.update.mockResolvedValue({})

      const result = await updateStreak('user-123')

      expect(result.newStreak).toBe(6)
      expect(result.streakMaintained).toBe(true)
      expect(result.streakBroken).toBe(false)
    })

    it('keeps streak same when completing same day', async () => {
      mockPrisma.userProfile.findUnique.mockResolvedValue({
        id: 'profile-1',
        userId: 'user-123',
        streakCount: 5,
        lastCompletedDate: new Date('2025-01-21'), // Today
      })
      mockPrisma.userProfile.update.mockResolvedValue({})

      const result = await updateStreak('user-123')

      expect(result.newStreak).toBe(5) // Stays the same
      expect(result.streakMaintained).toBe(true)
      expect(result.streakBroken).toBe(false)
    })

    it('breaks streak when more than 1 day has passed', async () => {
      mockPrisma.userProfile.findUnique.mockResolvedValue({
        id: 'profile-1',
        userId: 'user-123',
        streakCount: 10,
        lastCompletedDate: new Date('2025-01-19'), // 2 days ago
      })
      mockPrisma.userProfile.update.mockResolvedValue({})

      const result = await updateStreak('user-123')

      expect(result.newStreak).toBe(1)
      expect(result.streakMaintained).toBe(false)
      expect(result.streakBroken).toBe(true)
    })

    it('starts streak at 1 for first workout (no lastCompletedDate)', async () => {
      mockPrisma.userProfile.findUnique.mockResolvedValue({
        id: 'profile-1',
        userId: 'user-123',
        streakCount: 0,
        lastCompletedDate: null,
      })
      mockPrisma.userProfile.update.mockResolvedValue({})

      const result = await updateStreak('user-123')

      expect(result.newStreak).toBe(1)
      expect(result.streakMaintained).toBe(false)
      expect(result.streakBroken).toBe(false)
    })

    it('updates profile with new streak count and date', async () => {
      mockPrisma.userProfile.findUnique.mockResolvedValue({
        id: 'profile-1',
        userId: 'user-123',
        streakCount: 5,
        lastCompletedDate: new Date('2025-01-20'),
      })
      mockPrisma.userProfile.update.mockResolvedValue({})

      await updateStreak('user-123')

      expect(mockPrisma.userProfile.update).toHaveBeenCalledWith({
        where: { userId: 'user-123' },
        data: {
          streakCount: 6,
          lastCompletedDate: expect.any(Date),
        },
      })
    })
  })
})
