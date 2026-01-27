'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

type Step = 'welcome' | 'equipment' | 'baseline' | 'complete'

export default function OnboardingPage() {
  const router = useRouter()
  const [step, setStep] = useState<Step>('welcome')
  const [equipment, setEquipment] = useState({ bar: false, mat: false })
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login')
      } else {
        setIsAuthenticated(true)
        setLoading(false)
      }
    }
    checkAuth()
  }, [router, supabase.auth])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse">Loading...</div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return null
  }

  const completeOnboarding = async () => {
    setSaving(true)
    try {
      const response = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          equipment,
          onboardingComplete: true,
        }),
      })

      if (response.ok) {
        router.push('/today')
      }
    } catch (error) {
      console.error('Error completing onboarding:', error)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
      <div className="max-w-md mx-auto">
        {/* Progress indicator */}
        <div className="flex gap-2 mb-8 mt-4">
          {['welcome', 'equipment', 'baseline', 'complete'].map((s, i) => (
            <div
              key={s}
              className={`h-1.5 flex-1 rounded-full ${
                ['welcome', 'equipment', 'baseline', 'complete'].indexOf(step) >= i
                  ? 'bg-primary-500'
                  : 'bg-gray-300 dark:bg-gray-700'
              }`}
            />
          ))}
        </div>

        {/* Welcome step */}
        {step === 'welcome' && (
          <div className="card text-center space-y-6">
            <div className="text-5xl">🏋️</div>
            <h1 className="text-2xl font-bold">Welcome to RR Quest!</h1>
            <p className="text-gray-600 dark:text-gray-400">
              You're about to embark on a 24-week journey to your first pull-up and beyond.
              This program is based on the Reddit Recommended Routine, adapted for beginners.
            </p>
            <div className="bg-primary-50 dark:bg-primary-900/20 p-4 rounded-lg">
              <h3 className="font-semibold text-primary-700 dark:text-primary-400 mb-2">
                What to expect:
              </h3>
              <ul className="text-left text-sm text-gray-600 dark:text-gray-400 space-y-1">
                <li>• Daily workouts tailored to your level</li>
                <li>• Automatic progression as you get stronger</li>
                <li>• XP, levels, and badges for motivation</li>
                <li>• Streak tracking to build the habit</li>
              </ul>
            </div>
            <button onClick={() => setStep('equipment')} className="btn-primary w-full">
              Let's Get Started
            </button>
          </div>
        )}

        {/* Equipment step */}
        {step === 'equipment' && (
          <div className="card space-y-6">
            <h2 className="text-xl font-bold">Confirm Your Equipment</h2>
            <p className="text-gray-600 dark:text-gray-400">
              This program requires minimal equipment. Please confirm you have:
            </p>

            <div className="space-y-3">
              <label className={`flex items-center gap-4 p-4 rounded-lg border-2 cursor-pointer transition-colors ${equipment.bar ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-gray-200 dark:border-gray-700'}`}>
                <input
                  type="checkbox"
                  checked={equipment.bar}
                  onChange={(e) => setEquipment((prev) => ({ ...prev, bar: e.target.checked }))}
                  className="w-5 h-5 text-primary-500"
                />
                <div>
                  <div className="font-medium">Pull-up Bar</div>
                  <div className="text-sm text-gray-500">Door frame bar or outdoor bar</div>
                </div>
              </label>

              <label className={`flex items-center gap-4 p-4 rounded-lg border-2 cursor-pointer transition-colors ${equipment.mat ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-gray-200 dark:border-gray-700'}`}>
                <input
                  type="checkbox"
                  checked={equipment.mat}
                  onChange={(e) => setEquipment((prev) => ({ ...prev, mat: e.target.checked }))}
                  className="w-5 h-5 text-primary-500"
                />
                <div>
                  <div className="font-medium">Yoga Mat</div>
                  <div className="text-sm text-gray-500">Or soft floor surface</div>
                </div>
              </label>
            </div>

            {(!equipment.bar || !equipment.mat) && (
              <p className="text-amber-600 dark:text-amber-400 text-sm">
                Note: Both items are recommended for the full program experience.
              </p>
            )}

            <div className="flex gap-3">
              <button onClick={() => setStep('welcome')} className="btn-secondary flex-1">
                Back
              </button>
              <button onClick={() => setStep('baseline')} className="btn-primary flex-1">
                Continue
              </button>
            </div>
          </div>
        )}

        {/* Baseline step */}
        {step === 'baseline' && (
          <div className="card space-y-6">
            <h2 className="text-xl font-bold">Starting Point</h2>
            <p className="text-gray-600 dark:text-gray-400">
              No tests needed! The program starts at the very beginning and adapts to you as you progress.
            </p>

            <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
              <h3 className="font-semibold text-green-700 dark:text-green-400 mb-2">
                You'll start with:
              </h3>
              <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                <li>• Incline rows (easiest pulling exercise)</li>
                <li>• Wall push-ups</li>
                <li>• Bodyweight squats</li>
                <li>• Glute bridges</li>
                <li>• Basic core work</li>
              </ul>
            </div>

            <p className="text-sm text-gray-500 dark:text-gray-400">
              As you get stronger and hit the target reps consistently, the program will
              automatically advance you to harder progressions.
            </p>

            <div className="flex gap-3">
              <button onClick={() => setStep('equipment')} className="btn-secondary flex-1">
                Back
              </button>
              <button onClick={() => setStep('complete')} className="btn-primary flex-1">
                Continue
              </button>
            </div>
          </div>
        )}

        {/* Complete step */}
        {step === 'complete' && (
          <div className="card text-center space-y-6">
            <div className="text-5xl">🚀</div>
            <h2 className="text-2xl font-bold">You're All Set!</h2>
            <p className="text-gray-600 dark:text-gray-400">
              Your journey begins now. Your first quest awaits!
            </p>

            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg text-left">
              <h3 className="font-semibold mb-2">Quick tips:</h3>
              <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                <li>• Try to work out at the same time each day</li>
                <li>• Log your workouts to track progress</li>
                <li>• Focus on form over speed</li>
                <li>• Rest days are part of the program!</li>
              </ul>
            </div>

            <div className="flex gap-3">
              <button onClick={() => setStep('baseline')} className="btn-secondary flex-1">
                Back
              </button>
              <button
                onClick={completeOnboarding}
                disabled={saving}
                className="btn-primary flex-1 disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Start My Quest!'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
