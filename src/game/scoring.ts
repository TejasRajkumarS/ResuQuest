import { Question } from '../types'

export function nextStreak(currentStreak: number, isCorrect: boolean): number {
  return isCorrect ? currentStreak + 1 : 0
}

export function streakBonusPoints(streak: number): number {
  return streak > 1 ? streak * 25 : 0
}

export function pointsForCorrectAnswer(question: Question, resultingStreak: number): number {
  return question.resumeImpact.points + streakBonusPoints(resultingStreak)
}
