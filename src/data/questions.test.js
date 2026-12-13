import { describe, expect, it } from "vitest";
import { RESUME_QUESTIONS, shuffleQuestionOptions } from "./questions";
describe("RESUME_QUESTIONS bank integrity", () => {
  it("has unique ids", () => {
    const ids = RESUME_QUESTIONS.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it("every question has exactly 4 options and an in-range correctAnswer", () => {
    for (const q of RESUME_QUESTIONS) {
      expect(q.options, `question ${q.id}`).toHaveLength(4);
      expect(q.correctAnswer, `question ${q.id}`).toBeGreaterThanOrEqual(0);
      expect(q.correctAnswer, `question ${q.id}`).toBeLessThan(q.options.length);
      expect(q.question.trim(), `question ${q.id}`).not.toBe("");
      expect(q.explanation.trim(), `question ${q.id}`).not.toBe("");
    }
  });
});
describe("shuffleQuestionOptions", () => {
  it("keeps the correct answer attached to the same option text", () => {
    for (const q of RESUME_QUESTIONS) {
      const shuffled = shuffleQuestionOptions(q);
      expect(shuffled.options[shuffled.correctAnswer]).toBe(q.options[q.correctAnswer]);
      expect([...shuffled.options].sort()).toEqual([...q.options].sort());
    }
  });
  it("does not mutate the source question", () => {
    const q = RESUME_QUESTIONS[0];
    const optionsBefore = [...q.options];
    const correctBefore = q.correctAnswer;
    shuffleQuestionOptions(q);
    expect(q.options).toEqual(optionsBefore);
    expect(q.correctAnswer).toBe(correctBefore);
  });
});
