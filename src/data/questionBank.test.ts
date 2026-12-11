import { beforeEach, describe, expect, it } from 'vitest'
import {
  clearCustomQuestionBank,
  loadEffectiveQuestionBank,
  saveCustomQuestionBank,
  validateQuestionBank,
} from './questionBank'
import { RESUME_QUESTIONS } from './questions'
import { Question } from '../types'

function makeQuestion(id: number): Question {
  return {
    id,
    question: `Sample question ${id}?`,
    category: 'Action Verbs',
    options: ['one', 'two', 'three', 'four'],
    correctAnswer: 1,
    explanation: 'Because this option is correct.',
    resumeImpact: {
      unlockedTitle: 'Unlocked title',
      unlockedDescription: 'Unlocked description',
      points: 100,
      category: 'experience',
    },
  }
}

describe('validateQuestionBank', () => {
  it('accepts a well-formed bank', () => {
    const result = validateQuestionBank([makeQuestion(1), makeQuestion(2)])
    expect(result.valid).toBe(true)
    if (result.valid) expect(result.questions).toHaveLength(2)
  })

  it('rejects non-arrays and empty arrays', () => {
    expect(validateQuestionBank({})).toMatchObject({ valid: false })
    expect(validateQuestionBank([])).toMatchObject({ valid: false })
    expect(validateQuestionBank('nope')).toMatchObject({ valid: false })
  })

  it('rejects duplicate ids', () => {
    const result = validateQuestionBank([makeQuestion(1), makeQuestion(1)])
    expect(result.valid).toBe(false)
    if (!result.valid) expect(result.errors.join(' ')).toContain('duplicate id 1')
  })

  it('rejects malformed questions with specific errors', () => {
    const bad = makeQuestion(9)
    const cases: Array<{ mutate: (q: Question) => void; fragment: string }> = [
      { mutate: (q) => (q.options = ['a', 'b', 'c']), fragment: '"options"' },
      { mutate: (q) => (q.correctAnswer = 4), fragment: '"correctAnswer"' },
      {
        mutate: (q) => ((q as unknown as { category: string }).category = 'Unknown'),
        fragment: '"category"',
      },
      { mutate: (q) => (q.resumeImpact.points = 0), fragment: 'points' },
      { mutate: (q) => (q.question = '  '), fragment: '"question"' },
    ]
    for (const { mutate, fragment } of cases) {
      const candidate = makeQuestion(9)
      mutate(candidate)
      const result = validateQuestionBank([candidate])
      expect(result.valid, fragment).toBe(false)
      if (!result.valid) expect(result.errors.join(' ')).toContain(fragment)
      expect(bad.id).toBe(9)
    }
  })

  it('accepts the bundled bank itself', () => {
    const result = validateQuestionBank(RESUME_QUESTIONS)
    expect(result.valid).toBe(true)
  })
})

describe('effective question bank storage', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('falls back to the bundled bank by default', () => {
    const effective = loadEffectiveQuestionBank()
    expect(effective.source).toBe('bundled')
    expect(effective.questions).toBe(RESUME_QUESTIONS)
  })

  it('loads a saved custom bank', () => {
    const custom = [makeQuestion(101)]
    saveCustomQuestionBank(custom)
    const effective = loadEffectiveQuestionBank()
    expect(effective.source).toBe('custom')
    expect(effective.questions).toEqual(custom)
  })

  it('ignores corrupt or stale-version payloads', () => {
    localStorage.setItem('RESUQUEST_QUESTION_BANK_V1', '{not json')
    expect(loadEffectiveQuestionBank().source).toBe('bundled')

    localStorage.setItem(
      'RESUQUEST_QUESTION_BANK_V1',
      JSON.stringify({ version: 999, questions: [makeQuestion(1)] }),
    )
    expect(loadEffectiveQuestionBank().source).toBe('bundled')
  })

  it('clearing restores the bundled bank', () => {
    saveCustomQuestionBank([makeQuestion(7)])
    clearCustomQuestionBank()
    expect(loadEffectiveQuestionBank().source).toBe('bundled')
  })
})
