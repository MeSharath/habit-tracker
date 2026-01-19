import { NextResponse } from 'next/server'
import { seedBadges } from '@/lib/gamification/badges'

export async function POST() {
  try {
    await seedBadges()
    return NextResponse.json({ message: 'Badges seeded successfully' })
  } catch (error) {
    console.error('Error seeding badges:', error)
    return NextResponse.json({ error: 'Failed to seed badges' }, { status: 500 })
  }
}
