'use client';

import { useReducer } from 'react';
import { InterviewSession, SessionAction } from '@/lib/types';
import { DEFAULT_CONFIG as DC } from '@/lib/constants';

const initialState: InterviewSession = {
  config: DC,
  questions: [],
  answers: [],
  feedbacks: [],
  currentQuestionIndex: 0,
  phase: 'setup',
};

function sessionReducer(state: InterviewSession, action: SessionAction): InterviewSession {
  switch (action.type) {
    case 'SET_CONFIG':
      return {
        ...initialState,
        config: action.payload,
        phase: 'question',
      };

    case 'ADD_QUESTION':
      return {
        ...state,
        questions: [...state.questions, action.payload],
        phase: 'answering',
      };

    case 'SET_ANSWER':
      return {
        ...state,
        answers: [...state.answers, action.payload],
        phase: 'feedback',
      };

    case 'ADD_FEEDBACK':
      return {
        ...state,
        feedbacks: [...state.feedbacks, action.payload],
      };

    case 'NEXT_QUESTION': {
      const nextIndex = state.currentQuestionIndex + 1;
      if (nextIndex >= state.config.totalQuestions) {
        return { ...state, phase: 'complete' };
      }
      return {
        ...state,
        currentQuestionIndex: nextIndex,
        phase: 'question',
      };
    }

    case 'RESET':
      return initialState;

    default:
      return state;
  }
}

export function useInterviewSession() {
  const [session, dispatch] = useReducer(sessionReducer, initialState);

  return { session, dispatch };
}
