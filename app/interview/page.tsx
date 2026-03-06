'use client';

import { useEffect, useCallback, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useInterviewSession } from '@/hooks/useInterviewSession';
import { useStreamingFeedback } from '@/hooks/useStreamingFeedback';
import { ProgressBar } from '@/components/interview/ProgressBar';
import { QuestionCard } from '@/components/interview/QuestionCard';
import { AnswerInput } from '@/components/interview/AnswerInput';
import { MultipleChoice } from '@/components/interview/MultipleChoice';
import { FeedbackPanel } from '@/components/interview/FeedbackPanel';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { ThemeToggle } from '@/components/shared/ThemeToggle';
import { SessionConfig, Answer, Choice } from '@/lib/types';
import { DEFAULT_CONFIG } from '@/lib/constants';

export default function InterviewPage() {
  const router = useRouter();
  const { session, dispatch } = useInterviewSession();
  const streaming = useStreamingFeedback();
  const [choices, setChoices] = useState<Choice[]>([]);
  const [isLoadingChoices, setIsLoadingChoices] = useState(false);
  const [isLoadingQuestion, setIsLoadingQuestion] = useState(false);

  // Load config from sessionStorage
  useEffect(() => {
    const stored = sessionStorage.getItem('interviewConfig');
    const config: SessionConfig = stored ? JSON.parse(stored) : DEFAULT_CONFIG;
    dispatch({ type: 'SET_CONFIG', payload: config });
  }, [dispatch]);

  // Generate question when phase is 'question'
  const generateQuestion = useCallback(async () => {
    if (session.phase !== 'question' || !session.config) return;
    setIsLoadingQuestion(true);

    try {
      const res = await fetch('/api/generate-question', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          config: session.config,
          previousQuestions: session.questions.map(q => q.text),
        }),
      });
      const data = await res.json();
      if (data.question) {
        dispatch({ type: 'ADD_QUESTION', payload: data.question });
      }
    } catch (err) {
      console.error('Failed to generate question:', err);
    } finally {
      setIsLoadingQuestion(false);
    }
  }, [session.phase, session.config, session.questions, dispatch]);

  useEffect(() => {
    if (session.phase === 'question') {
      generateQuestion();
    }
  }, [session.phase]); // eslint-disable-line react-hooks/exhaustive-deps

  // Generate choices when answering in MC mode
  const generateChoices = useCallback(async () => {
    const currentQ = session.questions[session.currentQuestionIndex];
    if (!currentQ || session.config.answerMode !== 'multiple-choice') return;

    setIsLoadingChoices(true);
    setChoices([]);

    try {
      const res = await fetch('/api/generate-choices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: currentQ, config: session.config }),
      });
      const data = await res.json();
      if (data.choices) setChoices(data.choices);
    } catch (err) {
      console.error('Failed to generate choices:', err);
    } finally {
      setIsLoadingChoices(false);
    }
  }, [session.questions, session.currentQuestionIndex, session.config]);

  useEffect(() => {
    if (session.phase === 'answering' && session.config.answerMode === 'multiple-choice') {
      generateChoices();
    }
  }, [session.phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSubmitAnswer = async (text: string, choiceLabel?: 'A' | 'B' | 'C' | 'D') => {
    const currentQ = session.questions[session.currentQuestionIndex];
    if (!currentQ) return;

    const answer: Answer = {
      questionId: currentQ.id,
      text,
      choiceLabel,
      mode: session.config.answerMode,
    };

    dispatch({ type: 'SET_ANSWER', payload: answer });
    streaming.reset();

    // Start streaming evaluation
    const feedbackText = await streaming.startStream(currentQ, answer, session.config);
    if (feedbackText) {
      dispatch({
        type: 'ADD_FEEDBACK',
        payload: { questionId: currentQ.id, score: 0, streamedText: feedbackText },
      });
    }
  };

  const handleSubmitMC = (choice: Choice) => {
    handleSubmitAnswer(choice.text, choice.label);
  };

  const handleNext = () => {
    streaming.reset();
    setChoices([]);

    const nextIndex = session.currentQuestionIndex + 1;
    if (nextIndex >= session.config.totalQuestions) {
      // Save session to sessionStorage for results page
      sessionStorage.setItem('completedSession', JSON.stringify(session));
      dispatch({ type: 'NEXT_QUESTION' });
      router.push('/interview/results');
    } else {
      dispatch({ type: 'NEXT_QUESTION' });
    }
  };

  const handleReset = () => {
    dispatch({ type: 'RESET' });
    router.push('/');
  };

  const currentQ = session.questions[session.currentQuestionIndex];
  const isLastQuestion =
    session.currentQuestionIndex === session.config.totalQuestions - 1;

  if (session.phase === 'setup' || (session.phase === 'question' && isLoadingQuestion && !currentQ)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" label="Preparing your question..." />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-background">
      <header className="fixed top-0 right-0 p-4 z-50">
        <ThemeToggle />
      </header>

      <div className="container mx-auto px-4 py-12 max-w-2xl">
        <div className="space-y-6">
          {/* Progress */}
          <ProgressBar
            current={session.currentQuestionIndex + (session.phase === 'complete' ? 1 : 0)}
            total={session.config.totalQuestions}
            questionType={session.config.questionType}
            difficulty={session.config.difficulty}
          />

          {/* Question */}
          <AnimatePresence mode="wait">
            {currentQ && (
              <QuestionCard
                key={currentQ.id}
                question={currentQ}
                questionNumber={session.currentQuestionIndex + 1}
              />
            )}
          </AnimatePresence>

          {/* Answer Input */}
          <AnimatePresence mode="wait">
            {session.phase === 'answering' && currentQ && (
              <motion.div
                key="answer"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                {session.config.answerMode === 'free-text' ? (
                  <AnswerInput
                    onSubmit={text => handleSubmitAnswer(text)}
                    disabled={streaming.isStreaming}
                  />
                ) : (
                  <MultipleChoice
                    choices={choices}
                    onSubmit={handleSubmitMC}
                    disabled={streaming.isStreaming}
                    isLoading={isLoadingChoices}
                  />
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Feedback */}
          <AnimatePresence mode="wait">
            {session.phase === 'feedback' && (
              <FeedbackPanel
                key="feedback"
                streamedText={streaming.streamedText}
                isStreaming={streaming.isStreaming}
                isDone={streaming.isDone}
                isLastQuestion={isLastQuestion}
                onNext={handleNext}
                onReset={handleReset}
              />
            )}
          </AnimatePresence>
        </div>
      </div>
    </main>
  );
}
