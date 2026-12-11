import { describe, expect, it } from 'vitest'
import { nextStreak, pointsForCorrectAnswer, streakBonusPoints } from './scoring'
import { Question } from '../types'

const question: Question = {
  id: 1,
  question: 'Sample question?',
  category: 'Action Verbs',
  options: ['a', 'b', 'c', 'd'],
  correctAnswer: 0,
  explanation: 'Because reasons.',
  resumeImpact: {
    unlockedTitle: 'Title',
    unlockedDescription: 'Description',
    points: 200,
    category: 'experience',
  },
}

describe('nextStreak', () => {
  it('increments on correct answers', () => {
    expect(nextStreak(0, true)).toBe(1)
    expect(nextStreak(4, true)).toBe(5)
  })

  it('resets to zero on incorrect answers', () => {
    expect(nextStreak(7, false)).toBe(0)
  })
})

describe('streakBonusPoints', () => {
  it('pays nothing for streaks of 0 or 1', () => {
    expect(streakBonusPoints(0)).toBe(0)
    expect(streakBonusPoints(1)).toBe(0)
  })

  it('pays 25 points per streak step beyond the first', () => {
    expect(streakBonusPoints(2)).toBe(50)
    expect(streakBonusPoints(5)).toBe(125)
  })
})

describe('pointsForCorrectAnswer', () => {
  it('combines base points with the streak bonus', () => {
    expect(pointsForCorrectAnswer(question, 1)).toBe(200)
    expect(pointsForCorrectAnswer(question, 3)).toBe(275)
  })
})
