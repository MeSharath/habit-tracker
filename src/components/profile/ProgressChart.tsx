'use client'

interface ProgressChartProps {
  currentWeek: number
  totalWeeks?: number
  currentPhaseId: string
}

const phases = [
  { id: 'phase_1', name: 'Foundation', weeks: [1, 4], color: 'bg-green-500' },
  { id: 'phase_2', name: 'Building', weeks: [5, 8], color: 'bg-blue-500' },
  { id: 'phase_3', name: 'Developing', weeks: [9, 12], color: 'bg-purple-500' },
  { id: 'phase_4', name: 'Strengthening', weeks: [13, 16], color: 'bg-orange-500' },
  { id: 'phase_5', name: 'Advanced', weeks: [17, 20], color: 'bg-red-500' },
  { id: 'phase_6', name: 'Mastery', weeks: [21, 24], color: 'bg-yellow-500' },
]

export function ProgressChart({ currentWeek, totalWeeks = 24, currentPhaseId }: ProgressChartProps) {
  const progressPercent = Math.min((currentWeek / totalWeeks) * 100, 100)

  // Find current phase info
  const currentPhase = phases.find((p) => p.id === currentPhaseId) || phases[0]
  const phaseIndex = phases.findIndex((p) => p.id === currentPhaseId)

  return (
    <div className="space-y-4">
      {/* Overall Progress */}
      <div>
        <div className="flex justify-between text-sm mb-2">
          <span className="text-gray-600 dark:text-gray-400">Overall Progress</span>
          <span className="font-medium text-gray-900 dark:text-white">
            Week {currentWeek} of {totalWeeks}
          </span>
        </div>
        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-primary-400 to-primary-600 transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>Start</span>
          <span>{Math.round(progressPercent)}% Complete</span>
          <span>Graduate</span>
        </div>
      </div>

      {/* Phase Progress */}
      <div>
        <div className="flex justify-between text-sm mb-2">
          <span className="text-gray-600 dark:text-gray-400">Current Phase</span>
          <span className="font-medium text-gray-900 dark:text-white">
            {currentPhase.name} (Phase {phaseIndex + 1})
          </span>
        </div>

        {/* Phase Blocks */}
        <div className="flex gap-1">
          {phases.map((phase, idx) => {
            const isComplete = idx < phaseIndex
            const isCurrent = idx === phaseIndex
            const weeksInPhase = phase.weeks[1] - phase.weeks[0] + 1
            const currentWeekInPhase = isCurrent ? currentWeek - phase.weeks[0] + 1 : 0
            const phaseProgress = isCurrent
              ? (currentWeekInPhase / weeksInPhase) * 100
              : isComplete
              ? 100
              : 0

            return (
              <div key={phase.id} className="flex-1">
                <div
                  className={`h-2 rounded-full overflow-hidden ${
                    isComplete || isCurrent ? 'bg-gray-200 dark:bg-gray-700' : 'bg-gray-100 dark:bg-gray-800'
                  }`}
                >
                  <div
                    className={`h-full transition-all duration-500 ${phase.color}`}
                    style={{ width: `${phaseProgress}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>

        {/* Phase Labels */}
        <div className="flex gap-1 mt-1">
          {phases.map((phase, idx) => (
            <div
              key={phase.id}
              className={`flex-1 text-center text-xs ${
                idx === phaseIndex
                  ? 'text-primary-600 dark:text-primary-400 font-medium'
                  : 'text-gray-400 dark:text-gray-600'
              }`}
            >
              {idx + 1}
            </div>
          ))}
        </div>
      </div>

      {/* Milestone markers */}
      <div className="flex justify-between text-xs">
        <div className="text-center">
          <div className={`w-8 h-8 mx-auto rounded-full flex items-center justify-center ${
            currentWeek >= 4 ? 'bg-green-100 dark:bg-green-900/30' : 'bg-gray-100 dark:bg-gray-800'
          }`}>
            {currentWeek >= 4 ? '✓' : '1'}
          </div>
          <span className="text-gray-500 mt-1 block">Wk 4</span>
        </div>
        <div className="text-center">
          <div className={`w-8 h-8 mx-auto rounded-full flex items-center justify-center ${
            currentWeek >= 12 ? 'bg-purple-100 dark:bg-purple-900/30' : 'bg-gray-100 dark:bg-gray-800'
          }`}>
            {currentWeek >= 12 ? '✓' : '🏃'}
          </div>
          <span className="text-gray-500 mt-1 block">Halfway</span>
        </div>
        <div className="text-center">
          <div className={`w-8 h-8 mx-auto rounded-full flex items-center justify-center ${
            currentWeek >= 24 ? 'bg-yellow-100 dark:bg-yellow-900/30' : 'bg-gray-100 dark:bg-gray-800'
          }`}>
            {currentWeek >= 24 ? '🎓' : '🎯'}
          </div>
          <span className="text-gray-500 mt-1 block">Graduate</span>
        </div>
      </div>
    </div>
  )
}
