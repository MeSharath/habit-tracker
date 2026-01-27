'use client'

import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

export default function Home() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        router.push('/today')
      } else {
        setLoading(false)
      }
    }
    checkUser()
  }, [router, supabase.auth])

  if (loading) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center p-4">
        <div className="animate-pulse text-xl">Loading...</div>
      </main>
    )
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4">
      <div className="max-w-md w-full text-center space-y-8">
        <div className="space-y-4">
          <h1 className="text-4xl font-bold text-primary-600">RR Quest</h1>
          <p className="text-xl text-gray-600 dark:text-gray-400">
            Your 24-Week Bodyweight Fitness Journey
          </p>
          <p className="text-gray-500 dark:text-gray-500">
            Transform from beginner to your first pull-up with gamified daily quests
          </p>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="card">
              <div className="text-2xl font-bold text-primary-600">24</div>
              <div className="text-xs text-gray-500">Weeks</div>
            </div>
            <div className="card">
              <div className="text-2xl font-bold text-accent-600">6</div>
              <div className="text-xs text-gray-500">Phases</div>
            </div>
            <div className="card">
              <div className="text-2xl font-bold text-green-600">1</div>
              <div className="text-xs text-gray-500">Pull-up Goal</div>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <Link href="/login" className="btn-primary block w-full text-center">
            Login
          </Link>
          <Link href="/signup" className="btn-secondary block w-full text-center">
            Create Account
          </Link>
        </div>

        <div className="text-sm text-gray-500">
          Equipment needed: Pull-up bar + Yoga mat
        </div>
      </div>
    </main>
  )
}
