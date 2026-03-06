import { QuestionType, Difficulty, SessionConfig } from './types';

export const CANDIDATE_PROFILE = `
Candidate: Jason Mindlin — MBA candidate at Kellogg School of Management (Northwestern), graduating June 2026.
Background:
- Chief of Staff to CEO, Mountain Protocol (2023–2025): regulated digital-assets startup acquired by Anchorage Digital. Led $8M Series A, 5× AUM growth, full M&A exit process, and secured Bermuda Monetary Authority Class F regulatory license.
- Strategy & Operations Manager, Rappi (2022–2023): launched Turbo Restaurants instant-delivery sub-vertical from 0→7 countries in 6 months (1M+ orders). Drove $42M + $12M/yr EBITDA improvements through vendor contract renegotiations and automation. Top 5% "Rockstar" performer.
- Senior Consultant, The Mind Company (2020–2022): 10+ projects across Pharma, Medical Devices, PE, Banking, CPG in US, Europe, and Latam.
- MS Finance #1 out of 168, UCEMA Buenos Aires. BS Economics Magna Cum Laude, Universidad de Buenos Aires.
- Technical: Python/R (Advanced), SQL/Power BI (Intermediate), N8N workflow automation.
- Languages: Spanish (native), English (fluent), Portuguese (advanced).
`.trim();

export const QUESTION_TYPES: Record<QuestionType, string> = {
  behavioral: 'Behavioral (STAR-based, past experience)',
  case: 'Case (problem-solving, frameworks)',
  situational: 'Situational (hypothetical scenarios)',
};

export const DIFFICULTIES: Record<Difficulty, string> = {
  easy: 'Entry-level — broadly applicable prompts',
  medium: 'MBA recruiting — typical Kellogg/top-10 format',
  hard: 'Senior / leadership — C-suite and complex ambiguity',
};

export const DEFAULT_CONFIG: SessionConfig = {
  questionType: 'behavioral',
  difficulty: 'medium',
  answerMode: 'free-text',
  jobDescription: '',
  totalQuestions: 5,
};

export const ANTHROPIC_MODEL = 'claude-opus-4-5' as const;
