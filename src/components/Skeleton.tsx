'use client'

import React from 'react'

interface SkeletonProps {
  className?: string
}

/**
 * Base skeleton component with pulse animation
 */
export function Skeleton({ className = '' }: SkeletonProps) {
  return (
    <div
      className={`animate-pulse bg-gray-200 dark:bg-gray-700 rounded ${className}`}
    />
  )
}

/**
 * Skeleton for a card component
 */
export function CardSkeleton({ className = '' }: SkeletonProps) {
  return (
    <div className={`card p-4 ${className}`}>
      <Skeleton className="h-6 w-3/4 mb-3" />
      <Skeleton className="h-4 w-full mb-2" />
      <Skeleton className="h-4 w-5/6" />
    </div>
  )
}

/**
 * Skeleton for stats display
 */
export function StatsSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-3">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="card text-center p-4">
          <Skeleton className="h-8 w-16 mx-auto mb-2" />
          <Skeleton className="h-3 w-20 mx-auto" />
        </div>
      ))}
    </div>
  )
}

/**
 * Skeleton for workout/exercise list
 */
export function WorkoutListSkeleton({ items = 4 }: { items?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: items }).map((_, i) => (
        <div key={i} className="card p-4">
          <div className="flex justify-between items-start mb-2">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-5 w-16" />
          </div>
          <Skeleton className="h-4 w-24 mb-3" />
          <div className="flex gap-2">
            {[1, 2, 3].map((j) => (
              <Skeleton key={j} className="h-10 w-10" />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

/**
 * Skeleton for profile page
 */
export function ProfileSkeleton() {
  return (
    <div className="space-y-4">
      {/* Avatar and name */}
      <div className="flex items-center gap-4 p-4">
        <Skeleton className="h-16 w-16 rounded-full" />
        <div>
          <Skeleton className="h-6 w-32 mb-2" />
          <Skeleton className="h-4 w-24" />
        </div>
      </div>

      {/* Stats */}
      <StatsSkeleton />

      {/* Progress */}
      <CardSkeleton />

      {/* Badges */}
      <div className="card p-4">
        <Skeleton className="h-5 w-24 mb-3" />
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-10 w-10 rounded-full" />
          ))}
        </div>
      </div>
    </div>
  )
}

/**
 * Skeleton for today's workout page
 */
export function TodayWorkoutSkeleton() {
  return (
    <div className="space-y-4">
      {/* Header card */}
      <div className="card p-4">
        <Skeleton className="h-6 w-40 mb-2" />
        <Skeleton className="h-4 w-32 mb-3" />
        <Skeleton className="h-2 w-full rounded-full" />
      </div>

      {/* Warmup */}
      <div className="card p-4">
        <Skeleton className="h-5 w-24 mb-3" />
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex justify-between">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 w-16" />
            </div>
          ))}
        </div>
      </div>

      {/* Exercises */}
      <WorkoutListSkeleton items={3} />

      {/* Action button */}
      <Skeleton className="h-12 w-full rounded-lg" />
    </div>
  )
}

/**
 * Skeleton for history page
 */
export function HistorySkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="card p-4">
          <div className="flex justify-between items-start mb-2">
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-4 w-12" />
          </div>
          <Skeleton className="h-4 w-40 mb-2" />
          <div className="flex gap-4">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-4 w-16" />
          </div>
        </div>
      ))}
    </div>
  )
}

/**
 * Skeleton for analytics page
 */
export function AnalyticsSkeleton() {
  return (
    <div className="space-y-4">
      {/* Stats grid */}
      <StatsSkeleton />

      {/* Adherence chart */}
      <div className="card p-4">
        <Skeleton className="h-5 w-32 mb-3" />
        <div className="flex items-center gap-4">
          <Skeleton className="h-20 w-20 rounded-full" />
          <div className="flex-1">
            <Skeleton className="h-4 w-full mb-2" />
            <Skeleton className="h-3 w-3/4" />
          </div>
        </div>
      </div>

      {/* Volume chart */}
      <div className="card p-4">
        <Skeleton className="h-5 w-32 mb-3" />
        <div className="space-y-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-center gap-2">
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-4 flex-1 rounded-full" />
            </div>
          ))}
        </div>
      </div>

      {/* Heatmap */}
      <div className="card p-4">
        <Skeleton className="h-5 w-28 mb-3" />
        <div className="grid grid-cols-10 gap-1">
          {Array.from({ length: 30 }).map((_, i) => (
            <Skeleton key={i} className="aspect-square rounded-sm" />
          ))}
        </div>
      </div>
    </div>
  )
}

/**
 * Full page loading skeleton with header
 */
export function PageSkeleton({
  title,
  children,
}: {
  title?: string
  children?: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm sticky top-0 z-10">
        <div className="max-w-lg mx-auto px-4 py-4 flex justify-between items-center">
          <Skeleton className="h-5 w-16" />
          <Skeleton className="h-6 w-24" />
          <Skeleton className="h-5 w-16" />
        </div>
      </header>

      {/* Content */}
      <main className="max-w-lg mx-auto p-4">
        {children}
      </main>
    </div>
  )
}
