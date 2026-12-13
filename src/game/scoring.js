function nextStreak(currentStreak, isCorrect) {
  return isCorrect ? currentStreak + 1 : 0;
}
function streakBonusPoints(streak) {
  return streak > 1 ? streak * 25 : 0;
}
function pointsForCorrectAnswer(question, resultingStreak) {
  return question.resumeImpact.points + streakBonusPoints(resultingStreak);
}
export {
  nextStreak,
  pointsForCorrectAnswer,
  streakBonusPoints
};
