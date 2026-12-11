import { Question } from '../types'
import { RESUME_QUESTIONS } from './questions'

export const QUESTION_BANK_STORAGE_KEY = 'RESUQUEST_QUESTION_BANK_V1'
export const QUESTION_BANK_VERSION = 1

const QUESTION_CATEGORIES: ReadonlySet<string> = new Set([
  'Action Verbs',
  'Metrics & STAR',
  'Formatting & ATS',
  'Tailoring',
  'Structure & Summary',
  'Mistakes to Avoid',
])

const IMPACT_CATEGORIES: ReadonlySet<string> = new Set([
  'summary',
  'experience',
  'skills',
  'metrics',
  'formatting',
])

export type QuestionBankValidation =
  { valid: true; questions: Question[] } | { valid: false; errors: string[] }

export type QuestionBankSource = 'bundled' | 'custom'

export interface EffectiveQuestionBank {
  questions: Question[]
  source: QuestionBankSource
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

export function validateQuestionBank(input: unknown): QuestionBankValidation {
  if (!Array.isArray(input)) {
    return { valid: false, errors: ['The file must contain a JSON array of questions.'] }
  }
  if (input.length === 0) {
    return { valid: false, errors: ['The question bank is empty.'] }
  }

  const errors: string[] = []
  const seenIds = new Set<number>()

  input.forEach((item: unknown, index: number) => {
    const label = `Question ${index + 1}`
    if (!isRecord(item)) {
      errors.push(`${label}: must be an object.`)
      return
    }

    const id = item.id
    if (typeof id !== 'number' || !Number.isInteger(id) || id <= 0) {
      errors.push(`${label}: "id" must be a positive whole number.`)
    } else if (seenIds.has(id)) {
      errors.push(`${label}: duplicate id ${id}.`)
    } else {
      seenIds.add(id)
    }

    if (!isNonEmptyString(item.question)) {
      errors.push(`${label}: "question" must be a non-empty string.`)
    }
    if (typeof item.category !== 'string' || !QUESTION_CATEGORIES.has(item.category)) {
      errors.push(`${label}: "category" must be one of ${[...QUESTION_CATEGORIES].join(', ')}.`)
    }

    const options = item.options
    if (!Array.isArray(options) || options.length !== 4 || !options.every(isNonEmptyString)) {
      errors.push(`${label}: "options" must be an array of exactly 4 non-empty strings.`)
    }

    const correctAnswer = item.correctAnswer
    if (
      typeof correctAnswer !== 'number' ||
      !Number.isInteger(correctAnswer) ||
      correctAnswer < 0 ||
      correctAnswer > 3
    ) {
      errors.push(`${label}: "correctAnswer" must be a whole number between 0 and 3.`)
    }

    if (!isNonEmptyString(item.explanation)) {
      errors.push(`${label}: "explanation" must be a non-empty string.`)
    }

    const impact = item.resumeImpact
    if (!isRecord(impact)) {
      errors.push(`${label}: "resumeImpact" must be an object.`)
    } else {
      if (!isNonEmptyString(impact.unlockedTitle)) {
        errors.push(`${label}: resumeImpact.unlockedTitle must be a non-empty string.`)
      }
      if (!isNonEmptyString(impact.unlockedDescription)) {
        errors.push(`${label}: resumeImpact.unlockedDescription must be a non-empty string.`)
      }
      if (
        typeof impact.points !== 'number' ||
        !Number.isFinite(impact.points) ||
        impact.points <= 0
      ) {
        errors.push(`${label}: resumeImpact.points must be a positive number.`)
      }
      if (typeof impact.category !== 'string' || !IMPACT_CATEGORIES.has(impact.category)) {
        errors.push(
          `${label}: resumeImpact.category must be one of ${[...IMPACT_CATEGORIES].join(', ')}.`,
        )
      }
    }
  })

  if (errors.length > 0) {
    return { valid: false, errors: errors.slice(0, 20) }
  }
  return { valid: true, questions: input as Question[] }
}

export function loadEffectiveQuestionBank(): EffectiveQuestionBank {
  try {
    const raw = localStorage.getItem(QUESTION_BANK_STORAGE_KEY)
    if (!raw) return { questions: RESUME_QUESTIONS, source: 'bundled' }

    const parsed = JSON.parse(raw) as { version?: unknown; questions?: unknown }
    if (parsed.version !== QUESTION_BANK_VERSION) {
      return { questions: RESUME_QUESTIONS, source: 'bundled' }
    }
    const result = validateQuestionBank(parsed.questions)
    if (result.valid) return { questions: result.questions, source: 'custom' }
    return { questions: RESUME_QUESTIONS, source: 'bundled' }
  } catch {
    return { questions: RESUME_QUESTIONS, source: 'bundled' }
  }
}

export function saveCustomQuestionBank(questions: Question[]): void {
  localStorage.setItem(
    QUESTION_BANK_STORAGE_KEY,
    JSON.stringify({ version: QUESTION_BANK_VERSION, questions }),
  )
}

export function clearCustomQuestionBank(): void {
  localStorage.removeItem(QUESTION_BANK_STORAGE_KEY)
}
