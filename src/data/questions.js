import { shuffleArray } from "../utils/shuffle";
import bundledQuestions from "./questions.json";
const RESUME_QUESTIONS = bundledQuestions;
const shuffleQuestionOptions = (q) => {
  const optionsWithMeta = shuffleArray(
    q.options.map((optionText, idx) => ({
      text: optionText,
      isCorrect: idx === q.correctAnswer
    }))
  );
  const newOptions = optionsWithMeta.map((o) => o.text);
  const newCorrectAnswer = optionsWithMeta.findIndex((o) => o.isCorrect);
  return {
    ...q,
    options: newOptions,
    correctAnswer: newCorrectAnswer
  };
};
export {
  RESUME_QUESTIONS,
  shuffleQuestionOptions
};
