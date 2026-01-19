'use client'

import { useState, useEffect, useCallback, useRef } from 'react'

interface RestTimerProps {
  initialSeconds: number
  onComplete: () => void
  onSkip: () => void
}

export function RestTimer({ initialSeconds, onComplete, onSkip }: RestTimerProps) {
  const [seconds, setSeconds] = useState(initialSeconds)
  const [isRunning, setIsRunning] = useState(true)
  const completedRef = useRef(false)

  // Countdown timer
  useEffect(() => {
    if (!isRunning || seconds <= 0) return

    const interval = setInterval(() => {
      setSeconds((prev) => {
        if (prev <= 1) {
          setIsRunning(false)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [isRunning, seconds])

  // Handle timer completion
  useEffect(() => {
    if (seconds === 0 && !completedRef.current) {
      completedRef.current = true

      // Audio beep
      try {
        const audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
        const oscillator = audioContext.createOscillator()
        const gainNode = audioContext.createGain()

        oscillator.connect(gainNode)
        gainNode.connect(audioContext.destination)

        oscillator.frequency.value = 800
        oscillator.type = 'sine'
        gainNode.gain.value = 0.3

        oscillator.start()
        oscillator.stop(audioContext.currentTime + 0.2)

        // Second beep
        setTimeout(() => {
          const osc2 = audioContext.createOscillator()
          const gain2 = audioContext.createGain()
          osc2.connect(gain2)
          gain2.connect(audioContext.destination)
          osc2.frequency.value = 1000
          osc2.type = 'sine'
          gain2.gain.value = 0.3
          osc2.start()
          osc2.stop(audioContext.currentTime + 0.3)
        }, 250)
      } catch {
        // Audio not available
      }

      // Vibration
      if ('vibrate' in navigator) {
        navigator.vibrate([200, 100, 200])
      }

      // Auto-close after brief delay
      setTimeout(onComplete, 500)
    }
  }, [seconds, onComplete])

  const handleAddTime = useCallback(() => {
    setSeconds((prev) => prev + 30)
    setIsRunning(true)
  }, [])

  const handleSkip = useCallback(() => {
    setIsRunning(false)
    onSkip()
  }, [onSkip])

  // Format time display
  const minutes = Math.floor(seconds / 60)
  const secs = seconds % 60
  const displayTime = minutes > 0 ? `${minutes}:${secs.toString().padStart(2, '0')}` : seconds.toString()

  // Calculate progress for ring
  const progress = 1 - seconds / initialSeconds
  const circumference = 2 * Math.PI * 90
  const strokeDashoffset = circumference * (1 - progress)

  return (
    <div className="fixed inset-0 bg-gray-900/95 dark:bg-black/95 z-50 flex flex-col items-center justify-center">
      <div className="text-center">
        <h2 className="text-xl font-semibold text-white mb-8">Rest Time</h2>

        {/* Circular timer */}
        <div className="relative w-56 h-56 mx-auto mb-8">
          <svg className="w-full h-full transform -rotate-90">
            {/* Background circle */}
            <circle
              cx="112"
              cy="112"
              r="90"
              fill="none"
              stroke="rgba(255,255,255,0.2)"
              strokeWidth="8"
            />
            {/* Progress circle */}
            <circle
              cx="112"
              cy="112"
              r="90"
              fill="none"
              stroke="#10b981"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-1000 ease-linear"
            />
          </svg>
          {/* Timer text */}
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-6xl font-bold text-white tabular-nums">{displayTime}</span>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-4 justify-center">
          <button
            onClick={handleSkip}
            className="px-8 py-3 rounded-full bg-gray-700 hover:bg-gray-600 text-white font-medium transition-colors"
          >
            Skip
          </button>
          <button
            onClick={handleAddTime}
            className="px-8 py-3 rounded-full bg-primary-500 hover:bg-primary-600 text-white font-medium transition-colors"
          >
            +30s
          </button>
        </div>
      </div>
    </div>
  )
}
