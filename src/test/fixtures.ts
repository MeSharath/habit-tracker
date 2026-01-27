/**
 * Test fixtures for RR Quest
 */

import { UserProgramState } from '@/lib/program/types'

/**
 * Default user program state for testing
 */
export const defaultUserState: UserProgramState = {
  currentPhaseId: 'phase_1',
  currentWeek: 1,
  currentDayOfWeek: 1,
  pullProgressionIndex: 0,
  pushProgressionIndex: 0,
  squatProgressionIndex: 0,
  hingeProgressionIndex: 0,
  coreAntiExtIndex: 0,
  coreFlexionIndex: 0,
}

/**
 * User state at week 4 (end of phase 1)
 */
export const endPhase1UserState: UserProgramState = {
  ...defaultUserState,
  currentWeek: 4,
  currentDayOfWeek: 7,
  pullProgressionIndex: 1,
  pushProgressionIndex: 1,
  squatProgressionIndex: 1,
  hingeProgressionIndex: 1,
  coreAntiExtIndex: 1,
  coreFlexionIndex: 1,
}

/**
 * User state during deload week (week 16)
 */
export const deloadWeekUserState: UserProgramState = {
  ...defaultUserState,
  currentPhaseId: 'phase_4',
  currentWeek: 16,
  currentDayOfWeek: 1,
  pullProgressionIndex: 3,
  pushProgressionIndex: 3,
  squatProgressionIndex: 2,
  hingeProgressionIndex: 2,
  coreAntiExtIndex: 2,
  coreFlexionIndex: 2,
}

/**
 * Mock user profile data
 */
export const mockUserProfile = {
  id: 'profile-1',
  userId: 'user-123',
  displayName: 'Test User',
  currentPhaseId: 'phase_1',
  currentWeek: 1,
  currentDayOfWeek: 1,
  pullProgressionIndex: 0,
  pushProgressionIndex: 0,
  squatProgressionIndex: 0,
  hingeProgressionIndex: 0,
  coreAntiExtIndex: 0,
  coreFlexionIndex: 0,
  totalXp: 100,
  streakCount: 5,
  lastCompletedDate: new Date('2025-01-20'),
  createdAt: new Date('2025-01-01'),
  updatedAt: new Date('2025-01-20'),
}

/**
 * Mock exercise exposure data
 */
export const mockExerciseExposures = [
  {
    id: 'exp-1',
    userId: 'user-123',
    exerciseFamily: 'pull',
    date: new Date('2025-01-20'),
    sets: 3,
    minReps: 8,
    maxReps: 8,
    allSetsAtMax: true,
    rir: 2,
  },
  {
    id: 'exp-2',
    userId: 'user-123',
    exerciseFamily: 'pull',
    date: new Date('2025-01-18'),
    sets: 3,
    minReps: 8,
    maxReps: 8,
    allSetsAtMax: true,
    rir: 2,
  },
]

/**
 * Mock workout session
 */
export const mockWorkoutSession = {
  id: 'session-1',
  userId: 'user-123',
  date: new Date('2025-01-20'),
  phaseId: 'phase_1',
  week: 1,
  dayOfWeek: 1,
  dayType: 'strength_a',
  totalSets: 15,
  xpEarned: 25,
  completed: true,
  warmupCompleted: true,
  stretchCompleted: true,
  createdAt: new Date('2025-01-20'),
}

/**
 * Mock badges
 */
export const mockBadges = [
  {
    id: 'badge-1',
    name: 'First Quest',
    description: 'Complete your first workout',
    conditionType: 'streak',
    conditionConfig: { days: 1 },
    icon: '🏅',
  },
  {
    id: 'badge-2',
    name: 'Week Warrior',
    description: 'Complete 7 days in a row',
    conditionType: 'streak',
    conditionConfig: { days: 7 },
    icon: '🔥',
  },
  {
    id: 'badge-3',
    name: 'Century Club',
    description: 'Earn 100 XP',
    conditionType: 'xp_milestone',
    conditionConfig: { xp: 100 },
    icon: '💯',
  },
]
