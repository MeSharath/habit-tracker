'use client'

import { useState } from 'react'

interface ExerciseMediaProps {
  media: {
    type: 'youtube' | 'gif' | 'image'
    url: string
    thumbnail?: string
  }
}

export function ExerciseMedia({ media }: ExerciseMediaProps) {
  const [isLoaded, setIsLoaded] = useState(false)

  // YouTube video handling
  if (media.type === 'youtube') {
    // Extract video ID from URL
    const videoIdMatch = media.url.match(/(?:embed\/|watch\?v=|youtu\.be\/)([^&?/]+)/)
    const videoId = videoIdMatch ? videoIdMatch[1] : null

    if (!videoId) {
      return null
    }

    const thumbnailUrl = media.thumbnail || `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`

    if (!isLoaded) {
      return (
        <button
          onClick={() => setIsLoaded(true)}
          className="relative w-full aspect-video bg-gray-200 dark:bg-gray-700 rounded-lg overflow-hidden group"
        >
          <img
            src={thumbnailUrl}
            alt="Video thumbnail"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 flex items-center justify-center bg-black/30 group-hover:bg-black/40 transition-colors">
            <div className="w-16 h-16 rounded-full bg-red-600 flex items-center justify-center">
              <svg className="w-8 h-8 text-white ml-1" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>
          </div>
          <span className="absolute bottom-2 left-2 text-xs text-white bg-black/60 px-2 py-1 rounded">
            Tap to load video
          </span>
        </button>
      )
    }

    return (
      <div className="relative w-full aspect-video rounded-lg overflow-hidden">
        <iframe
          src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`}
          title="Exercise demonstration"
          className="absolute inset-0 w-full h-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    )
  }

  // GIF handling
  if (media.type === 'gif') {
    if (!isLoaded) {
      return (
        <button
          onClick={() => setIsLoaded(true)}
          className="relative w-full aspect-video bg-gray-200 dark:bg-gray-700 rounded-lg overflow-hidden group"
        >
          {media.thumbnail && (
            <img
              src={media.thumbnail}
              alt="GIF thumbnail"
              className="w-full h-full object-cover"
            />
          )}
          <div className="absolute inset-0 flex items-center justify-center bg-black/30 group-hover:bg-black/40 transition-colors">
            <div className="px-4 py-2 bg-white/90 dark:bg-gray-800/90 rounded-full font-medium text-sm">
              Tap to load GIF
            </div>
          </div>
        </button>
      )
    }

    return (
      <div className="relative w-full rounded-lg overflow-hidden">
        <img
          src={media.url}
          alt="Exercise demonstration"
          className="w-full h-auto"
        />
      </div>
    )
  }

  // Image handling
  if (media.type === 'image') {
    return (
      <div className="relative w-full rounded-lg overflow-hidden">
        <img
          src={media.url}
          alt="Exercise demonstration"
          className="w-full h-auto"
        />
      </div>
    )
  }

  return null
}
