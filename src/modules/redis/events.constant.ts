export const EVENTS = {
    QUIZ_STARTED: 'QuizStarted',
    QUESTION_STARTED: 'QuestionStarted',
    ANSWER_SUBMITTED: 'AnswerSubmitted', // Từ Gateway -> QuizService
    ANSWER_EVALUATED: 'AnswerEvaluated', // Từ QuizService -> Ranking/Analytics
    LEADERBOARD_UPDATED: 'LeaderboardUpdated' // Từ Ranking -> Gateway
}