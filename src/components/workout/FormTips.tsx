'use client'

import { useState } from 'react'
import { ExerciseFormTips } from '@/lib/program/types'
import { ExerciseMedia } from './ExerciseMedia'

interface FormTipsProps {
  tips: ExerciseFormTips
  showMedia?: boolean
}

export function FormTips({ tips, showMedia = false }: FormTipsProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  return (
    <div className="mt-2">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 transition-colors"
      >
        <svg
          className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-90' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
        <span>Form Tips</span>
      </button>

      {isExpanded && (
        <div className="mt-2 p-3 bg-gray-100 dark:bg-gray-800 rounded-lg space-y-3">
          {/* Media section */}
          {showMedia && tips.media && (
            <div className="mb-3">
              <ExerciseMedia media={tips.media} />
            </div>
          )}

          {/* Tips list */}
          <div>
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Do:</h4>
            <ul className="space-y-1">
              {tips.tips.map((tip, index) => (
                <li key={index} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <span className="text-green-500 mt-0.5">•</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Avoid list */}
          {tips.avoid && tips.avoid.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Avoid:</h4>
              <ul className="space-y-1">
                {tips.avoid.map((item, index) => (
                  <li key={index} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <span className="text-red-500 mt-0.5">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
