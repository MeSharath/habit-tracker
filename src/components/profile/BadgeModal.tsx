'use client'

import { useEffect, useRef } from 'react'

interface Badge {
  id: string
  name: string
  description: string
  icon: string | null
  earnedAt: string
}

interface BadgeModalProps {
  badge: Badge | null
  onClose: () => void
}

export function BadgeModal({ badge, onClose }: BadgeModalProps) {
  const modalRef = useRef<HTMLDivElement>(null)

  // Close on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [onClose])

  // Close on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
        onClose()
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [onClose])

  if (!badge) return null

  const earnedDate = new Date(badge.earnedAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div
        ref={modalRef}
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-sm w-full p-6 animate-in fade-in zoom-in duration-200"
      >
        {/* Badge Icon */}
        <div className="text-center mb-4">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-accent-100 dark:bg-accent-900/30 mb-3">
            <span className="text-5xl">{badge.icon || '🏅'}</span>
          </div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">
            {badge.name}
          </h3>
        </div>

        {/* Description */}
        <p className="text-center text-gray-600 dark:text-gray-400 mb-4">
          {badge.description}
        </p>

        {/* Earned Date */}
        <div className="text-center text-sm text-gray-500 dark:text-gray-500 mb-6">
          Earned on {earnedDate}
        </div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="w-full py-3 px-4 bg-accent-500 hover:bg-accent-600 text-white font-medium rounded-xl transition-colors"
        >
          Close
        </button>
      </div>
    </div>
  )
}
