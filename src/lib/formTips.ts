import { ExerciseFormTips } from './program/types'
import formTipsData from '@/data/form-tips.json'

const tipsMap = formTipsData as Record<string, ExerciseFormTips>

/**
 * Get form tips for a specific exercise by ID
 * Returns undefined if no tips exist for the exercise
 */
export function getFormTips(exerciseId: string): ExerciseFormTips | undefined {
  return tipsMap[exerciseId]
}

/**
 * Check if form tips exist for an exercise
 */
export function hasFormTips(exerciseId: string): boolean {
  return exerciseId in tipsMap
}

/**
 * Get all exercise IDs that have form tips
 */
export function getAllTipExerciseIds(): string[] {
  return Object.keys(tipsMap)
}
