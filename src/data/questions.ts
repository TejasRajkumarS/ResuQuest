import { Question } from '../types'
import { shuffleArray } from '../utils/shuffle'
import bundledQuestions from './questions.json'

export const RESUME_QUESTIONS: Question[] = bundledQuestions as unknown as Question[]

/**
 * Shuffles the options array of a question and correctly updates
 * the `correctAnswer` index.
 */
export const shuffleQuestionOptions = (q: Question): Question => {
  const optionsWithMeta = shuffleArray(
    q.options.map((optionText, idx) => ({
      text: optionText,
      isCorrect: idx === q.correctAnswer,
    })),
  )

  const newOptions = optionsWithMeta.map((o) => o.text)
  const newCorrectAnswer = optionsWithMeta.findIndex((o) => o.isCorrect)

  return {
    ...q,
    options: newOptions,
    correctAnswer: newCorrectAnswer,
  }
}
