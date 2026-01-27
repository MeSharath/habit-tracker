import { calculateXp, calculateLevel, getXpForLevel } from './xp'

describe('XP Calculations', () => {
  describe('calculateXp', () => {
    it('returns 1 XP per completed set', () => {
      const result = calculateXp(10, 'rest')
      expect(result.setsXp).toBe(10)
    })

    it('returns 10 XP bonus for strength days', () => {
      const result = calculateXp(0, 'strength_a')
      expect(result.bonusXp).toBe(10)
    })

    it('returns 10 XP bonus for strength_b days', () => {
      const result = calculateXp(0, 'strength_b')
      expect(result.bonusXp).toBe(10)
    })

    it('returns 7 XP bonus for skill days', () => {
      const result = calculateXp(0, 'skill')
      expect(result.bonusXp).toBe(7)
    })

    it('returns 7 XP bonus for mobility days', () => {
      const result = calculateXp(0, 'mobility')
      expect(result.bonusXp).toBe(7)
    })

    it('returns 5 XP bonus for rest/other days', () => {
      const result = calculateXp(0, 'rest')
      expect(result.bonusXp).toBe(5)
    })

    it('calculates correct total XP for strength day with sets', () => {
      const result = calculateXp(15, 'strength_a')
      expect(result.setsXp).toBe(15)
      expect(result.bonusXp).toBe(10)
      expect(result.totalXp).toBe(25)
    })

    it('handles zero sets correctly', () => {
      const result = calculateXp(0, 'rest')
      expect(result.setsXp).toBe(0)
      expect(result.totalXp).toBe(5) // Just the bonus
    })
  })

  describe('calculateLevel', () => {
    it('returns level 1 for 0 XP', () => {
      expect(calculateLevel(0)).toBe(1)
    })

    it('returns level 1 for 99 XP', () => {
      expect(calculateLevel(99)).toBe(1)
    })

    it('returns level 2 for 100 XP', () => {
      expect(calculateLevel(100)).toBe(2)
    })

    it('returns level 2 for 199 XP', () => {
      expect(calculateLevel(199)).toBe(2)
    })

    it('returns level 3 for 200 XP', () => {
      expect(calculateLevel(200)).toBe(3)
    })

    it('returns level 11 for 1000 XP', () => {
      expect(calculateLevel(1000)).toBe(11)
    })
  })

  describe('getXpForLevel', () => {
    it('returns current: 0 and needed: 100', () => {
      const result = getXpForLevel(1)
      expect(result.current).toBe(0)
      expect(result.needed).toBe(100)
    })

    it('returns same values for any level (simplified implementation)', () => {
      const result = getXpForLevel(5)
      expect(result.current).toBe(0)
      expect(result.needed).toBe(100)
    })
  })
})
