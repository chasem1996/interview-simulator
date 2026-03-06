export type QuestionType = 'behavioral' | 'case' | 'situational';
export type Difficulty = 'easy' | 'medium' | 'hard';
export type AnswerMode = 'free-text' | 'multiple-choice';

export interface SessionConfig {
  questionType: QuestionType;
  difficulty: Difficulty;
  answerMode: AnswerMode;
  jobDescription: string;
  totalQuestions: number;
}

export interface Question {
  id: string;
  text: string;
  type: QuestionType;
  difficulty: Difficulty;
}

export interface Choice {
  label: 'A' | 'B' | 'C' | 'D';
  text: string;
}

export interface Answer {
  questionId: string;
  text: string;
  choiceLabel?: 'A' | 'B' | 'C' | 'D';
  mode: AnswerMode;
}

export interface Feedback {
  questionId: string;
  score: number;
  streamedText: string;
}

export interface InterviewSession {
  config: SessionConfig;
  questions: Question[];
  answers: Answer[];
  feedbacks: Feedback[];
  currentQuestionIndex: number;
  phase: 'setup' | 'question' | 'answering' | 'feedback' | 'complete';
}

export type SessionAction =
  | { type: 'SET_CONFIG'; payload: SessionConfig }
  | { type: 'ADD_QUESTION'; payload: Question }
  | { type: 'SET_ANSWER'; payload: Answer }
  | { type: 'ADD_FEEDBACK'; payload: Feedback }
  | { type: 'NEXT_QUESTION' }
  | { type: 'RESET' };
