import { SessionConfig, Question, Answer } from './types';
import { CANDIDATE_PROFILE } from './constants';

const COACH_SYSTEM = `You are an elite MBA interview coach specializing in top-10 business school recruiting. You have deep expertise in behavioral, case, and situational interview formats. You personalize every question to the candidate's specific background and experience.

Candidate profile:
${CANDIDATE_PROFILE}`;

const EVALUATOR_SYSTEM = `You are an elite MBA interview evaluator and coach. You provide detailed, actionable, structured feedback that helps candidates continuously improve. You evaluate answers using the STAR framework (Situation, Task, Action, Result) and give specific, personalized coaching.

Candidate profile:
${CANDIDATE_PROFILE}`;

export function buildGenerateQuestionPrompt(
  config: SessionConfig,
  previousQuestions: string[]
): { system: string; user: string } {
  const previousList =
    previousQuestions.length > 0
      ? `\n\nPrevious questions asked (do NOT repeat these):\n${previousQuestions.map((q, i) => `${i + 1}. ${q}`).join('\n')}`
      : '';

  const jobContext =
    config.jobDescription.trim()
      ? `\n\nTarget job description (tailor the question to this role):\n${config.jobDescription.trim()}`
      : '';

  const difficultyGuide = {
    easy: 'broadly applicable, straightforward, entry-level MBA prompt',
    medium: 'typical top-10 MBA recruiting question — expects structured, quantified answer',
    hard: 'senior/leadership-level question with high ambiguity, complex trade-offs, or C-suite decision-making',
  }[config.difficulty];

  const typeGuide = {
    behavioral: 'a behavioral question starting with "Tell me about a time..." or "Describe a situation where..." based on past real experience',
    case: 'a case interview question involving market sizing, business problem-solving, or strategic frameworks — keep it answerable in 2–3 minutes verbally',
    situational: 'a situational/hypothetical question starting with "Imagine you are..." or "How would you approach..." that tests judgment and decision-making',
  }[config.questionType];

  return {
    system: COACH_SYSTEM,
    user: `Generate ${typeGuide} at ${config.difficulty} difficulty (${difficultyGuide}).

The question should:
- Be highly relevant to the candidate's background (fintech/crypto startup, Latam ops, consulting, MBA)
- Be specific and thought-provoking, not generic
- Be answerable in 3–5 minutes${previousList}${jobContext}

Respond with ONLY valid JSON in this exact format:
{"question": "Your question here"}`,
  };
}

export function buildGenerateChoicesPrompt(
  question: Question,
  config: SessionConfig
): { system: string; user: string } {
  const jobContext =
    config.jobDescription.trim()
      ? `\n\nTarget job description context:\n${config.jobDescription.trim()}`
      : '';

  return {
    system: COACH_SYSTEM,
    user: `Given this interview question and the candidate's background, generate exactly 4 multiple-choice answer options (A, B, C, D).

Question: "${question.text}"${jobContext}

Requirements:
- Option A: Strong answer — well-structured STAR format, specific metrics, leadership shown, excellent
- Option B: Decent answer — structured but lacks specificity or measurable impact
- Option C: Weak answer — too generic, vague, no structure, misses key points
- Option D: Poor answer — off-topic, too short, shows lack of preparation or self-awareness

Each option should be 2–4 sentences. Make them realistic and plausible, not obviously bad.

Respond with ONLY valid JSON in this exact format:
{"choices": [{"label": "A", "text": "..."}, {"label": "B", "text": "..."}, {"label": "C", "text": "..."}, {"label": "D", "text": "..."}]}`,
  };
}

export function buildEvaluateAnswerPrompt(
  question: Question,
  answer: Answer,
  config: SessionConfig
): { system: string; user: string } {
  const jobContext =
    config.jobDescription.trim()
      ? `\n\nTarget role context:\n${config.jobDescription.trim()}`
      : '';

  const modeNote =
    answer.mode === 'multiple-choice'
      ? `\n\nNote: The candidate selected this as a multiple-choice option (${answer.choiceLabel}). Evaluate based on the quality of the answer text itself.`
      : '';

  return {
    system: EVALUATOR_SYSTEM,
    user: `Evaluate this interview answer. Be rigorous but constructive.

**Question:** ${question.text}
**Question Type:** ${config.questionType} | **Difficulty:** ${config.difficulty}${jobContext}${modeNote}

**Candidate's Answer:**
${answer.text}

Provide structured feedback in this exact markdown format:

## Score: [X/10]

## STAR Analysis
**Situation:** [Was the context/situation clearly established? 1–2 sentences of feedback]
**Task:** [Was the candidate's role/responsibility clear? 1–2 sentences]
**Action:** [Were the specific actions taken detailed and credible? 1–2 sentences]
**Result:** [Were outcomes quantified and impactful? 1–2 sentences]

## Strengths
- [Specific strength 1]
- [Specific strength 2]
- [Specific strength 3 if warranted]

## Areas to Improve
- [Specific, actionable improvement 1]
- [Specific, actionable improvement 2]
- [Specific, actionable improvement 3 if warranted]

## Overall
[2–3 sentences of honest, specific, encouraging coaching. Reference Jason's actual background where relevant to suggest how he could draw on real experiences better.]`,
  };
}
