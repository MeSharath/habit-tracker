/**
 * Mock Prisma client for testing
 */

export const mockPrisma = {
  userProfile: {
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
  workoutSession: {
    findMany: jest.fn(),
    findFirst: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    count: jest.fn(),
  },
  exerciseLog: {
    findMany: jest.fn(),
    create: jest.fn(),
    createMany: jest.fn(),
  },
  exerciseExposure: {
    findMany: jest.fn(),
    create: jest.fn(),
  },
  badge: {
    findMany: jest.fn(),
    upsert: jest.fn(),
  },
  userBadge: {
    findMany: jest.fn(),
    create: jest.fn(),
  },
  $transaction: jest.fn((fn) => fn(mockPrisma)),
}

// Reset all mock functions
export function resetPrismaMocks() {
  Object.values(mockPrisma).forEach((model) => {
    if (typeof model === 'object' && model !== null) {
      Object.values(model).forEach((fn) => {
        if (jest.isMockFunction(fn)) {
          fn.mockReset()
        }
      })
    }
  })
}

// Mock the prisma module
jest.mock('@/lib/prisma', () => ({
  prisma: mockPrisma,
}))
