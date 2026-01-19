'use client'

import Link from 'next/link'
import { ThemeToggle } from '@/components/ui/ThemeToggle'

interface GamificationHeaderProps {
  xp: number
  level: number
  streak: number
}

export function GamificationHeader({ xp, level, streak }: GamificationHeaderProps) {
  // XP needed for next level (100 XP per level)
  const xpForNextLevel = level * 100
  const xpProgress = xp % 100
  const progressPercent = (xpProgress / 100) * 100

  return (
    <header className="bg-white dark:bg-gray-800 shadow-sm sticky top-0 z-10">
      <div className="max-w-lg mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Logo/Title */}
          <Link href="/today" className="text-xl font-bold text-primary-600">
            RR Quest
          </Link>

          {/* Stats */}
          <div className="flex items-center gap-3">
            {/* Theme Toggle */}
            <ThemeToggle />

            {/* Streak */}
            <div className="flex items-center gap-1">
              <span className="text-orange-500">🔥</span>
              <span className="font-semibold">{streak}</span>
            </div>

            {/* Level */}
            <Link href="/profile" className="flex items-center gap-2">
              <div className="relative">
                <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center">
                  <span className="font-bold text-primary-600 dark:text-primary-400">{level}</span>
                </div>
                {/* XP Progress ring */}
                <svg className="absolute inset-0 w-10 h-10 -rotate-90">
                  <circle
                    cx="20"
                    cy="20"
                    r="18"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    className="text-gray-200 dark:text-gray-700"
                  />
                  <circle
                    cx="20"
                    cy="20"
                    r="18"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeDasharray={`${progressPercent * 1.13} 113`}
                    className="text-primary-500"
                  />
                </svg>
              </div>
            </Link>
          </div>
        </div>

        {/* XP Bar (full width) */}
        <div className="mt-2">
          <div className="flex justify-between text-xs text-gray-500 mb-1">
            <span>Level {level}</span>
            <span>{xpProgress} / 100 XP</span>
          </div>
          <div className="h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-primary-500 transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>
    </header>
  )
}
