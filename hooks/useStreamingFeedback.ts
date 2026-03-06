'use client';

import { useState, useCallback } from 'react';
import { Question, Answer, SessionConfig } from '@/lib/types';

interface StreamingFeedbackState {
  streamedText: string;
  isStreaming: boolean;
  isDone: boolean;
  error: string | null;
}

export function useStreamingFeedback() {
  const [state, setState] = useState<StreamingFeedbackState>({
    streamedText: '',
    isStreaming: false,
    isDone: false,
    error: null,
  });

  const startStream = useCallback(
    async (question: Question, answer: Answer, config: SessionConfig) => {
      setState({ streamedText: '', isStreaming: true, isDone: false, error: null });

      try {
        const res = await fetch('/api/evaluate-answer', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ question, answer, config }),
        });

        if (!res.ok || !res.body) {
          throw new Error(`Request failed: ${res.status}`);
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let accumulated = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          accumulated += chunk;
          setState(prev => ({ ...prev, streamedText: accumulated }));
        }

        setState({ streamedText: accumulated, isStreaming: false, isDone: true, error: null });
        return accumulated;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Streaming error';
        setState(prev => ({ ...prev, isStreaming: false, error: message }));
        return null;
      }
    },
    []
  );

  const reset = useCallback(() => {
    setState({ streamedText: '', isStreaming: false, isDone: false, error: null });
  }, []);

  return { ...state, startStream, reset };
}
