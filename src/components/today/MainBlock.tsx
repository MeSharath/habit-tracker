import { ResolvedWorkout, ResolvedExercise } from '@/lib/program/types'

interface MainBlockProps {
  workout: ResolvedWorkout
}

function ExerciseDisplay({ exercise }: { exercise: ResolvedExercise }) {
  return (
    <div className="flex justify-between items-start py-2 border-b border-gray-100 dark:border-gray-700 last:border-0">
      <div>
        <p className="font-medium text-gray-800 dark:text-gray-200">{exercise.name}</p>
        {exercise.notes && (
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{exercise.notes}</p>
        )}
      </div>
      <div className="text-right text-sm text-gray-600 dark:text-gray-400">
        <p>{exercise.sets} sets</p>
        {exercise.reps && (
          <p>{exercise.reps[0]}-{exercise.reps[1]} reps{exercise.perSide ? '/side' : ''}</p>
        )}
        {exercise.timeSec && (
          <p>
            {Array.isArray(exercise.timeSec)
              ? `${exercise.timeSec[0]}-${exercise.timeSec[1]}s`
              : `${exercise.timeSec}s`}
          </p>
        )}
        {exercise.eccentricSec && (
          <p className="text-xs">{exercise.eccentricSec[0]}-{exercise.eccentricSec[1]}s eccentric</p>
        )}
      </div>
    </div>
  )
}

export function MainBlock({ workout }: MainBlockProps) {
  const hasContent =
    workout.strengthPairs?.length ||
    workout.strengthBlocks?.length ||
    workout.coreTriplet?.length ||
    workout.coreBlocks?.length ||
    workout.skillBlocks?.length

  if (!hasContent) {
    return null
  }

  return (
    <div className="space-y-4">
      {/* Strength Pairs */}
      {workout.strengthPairs?.map((pair) => (
        <div key={pair.pair} className="card">
          <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
            Pair {pair.pair}
          </h4>
          {pair.exercises.map((exercise, idx) => (
            <ExerciseDisplay key={idx} exercise={exercise} />
          ))}
        </div>
      ))}

      {/* Strength Blocks */}
      {workout.strengthBlocks?.map((block, blockIdx) => (
        <div key={blockIdx} className="card">
          <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
            {block.name}
          </h4>
          {block.notes && (
            <p className="text-xs text-amber-600 dark:text-amber-400 mb-2">{block.notes}</p>
          )}
          {block.exercises.map((exercise, idx) => (
            <ExerciseDisplay key={idx} exercise={exercise} />
          ))}
        </div>
      ))}

      {/* Core Triplet */}
      {workout.coreTriplet && workout.coreTriplet.length > 0 && (
        <div className="card">
          <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
            Core Triplet
          </h4>
          {workout.coreTriplet.map((exercise, idx) => (
            <ExerciseDisplay key={idx} exercise={exercise} />
          ))}
        </div>
      )}

      {/* Core Blocks */}
      {workout.coreBlocks && workout.coreBlocks.length > 0 && (
        <div className="card">
          <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
            Core Work
          </h4>
          {workout.coreBlocks.map((exercise, idx) => (
            <ExerciseDisplay key={idx} exercise={exercise} />
          ))}
        </div>
      )}

      {/* Skill Blocks */}
      {workout.skillBlocks?.map((block, blockIdx) => (
        <div key={blockIdx} className="card bg-purple-50 dark:bg-purple-900/20">
          <h4 className="text-sm font-medium text-purple-700 dark:text-purple-400 mb-2">
            {block.name}
          </h4>
          {block.exercises.map((exercise, idx) => (
            <ExerciseDisplay key={idx} exercise={exercise} />
          ))}
        </div>
      ))}
    </div>
  )
}
