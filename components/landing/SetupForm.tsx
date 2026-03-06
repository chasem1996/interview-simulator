'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { SessionConfig, QuestionType, Difficulty, AnswerMode } from '@/lib/types';
import { QUESTION_TYPES, DIFFICULTIES, DEFAULT_CONFIG } from '@/lib/constants';

export function SetupForm() {
  const router = useRouter();
  const [config, setConfig] = useState<SessionConfig>(DEFAULT_CONFIG);

  const handleStart = () => {
    // Store config in sessionStorage for the interview page
    sessionStorage.setItem('interviewConfig', JSON.stringify(config));
    router.push('/interview');
  };

  const updateConfig = <K extends keyof SessionConfig>(key: K, value: SessionConfig[K]) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  };

  return (
    <Card className="w-full max-w-2xl mx-auto shadow-lg">
      <CardHeader>
        <CardTitle className="text-xl">Configure Your Session</CardTitle>
        <CardDescription>
          Customize question type, difficulty, and answer format. Add a job description
          to get role-tailored questions.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Question Type */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Question Type</label>
          <div className="flex gap-2 flex-wrap">
            {(Object.keys(QUESTION_TYPES) as QuestionType[]).map(type => (
              <button
                key={type}
                onClick={() => updateConfig('questionType', type)}
                className={`px-4 py-2 rounded-full text-sm font-medium border transition-all ${
                  config.questionType === type
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-background border-border hover:bg-accent'
                }`}
              >
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">{QUESTION_TYPES[config.questionType]}</p>
        </div>

        <Separator />

        {/* Difficulty */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Difficulty</label>
          <div className="flex gap-2 flex-wrap">
            {(Object.keys(DIFFICULTIES) as Difficulty[]).map(d => (
              <button
                key={d}
                onClick={() => updateConfig('difficulty', d)}
                className={`px-4 py-2 rounded-full text-sm font-medium border transition-all ${
                  config.difficulty === d
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-background border-border hover:bg-accent'
                }`}
              >
                {d.charAt(0).toUpperCase() + d.slice(1)}
              </button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">{DIFFICULTIES[config.difficulty]}</p>
        </div>

        <Separator />

        {/* Answer Mode */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Answer Mode</label>
          <div className="flex gap-2 flex-wrap">
            {(['free-text', 'multiple-choice'] as AnswerMode[]).map(mode => (
              <button
                key={mode}
                onClick={() => updateConfig('answerMode', mode)}
                className={`px-4 py-2 rounded-full text-sm font-medium border transition-all ${
                  config.answerMode === mode
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-background border-border hover:bg-accent'
                }`}
              >
                {mode === 'free-text' ? 'Free Text' : 'Multiple Choice'}
              </button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            {config.answerMode === 'free-text'
              ? 'Type your answer in full — best for real practice'
              : 'Choose from 4 AI-generated options — great for concept review'}
          </p>
        </div>

        <Separator />

        {/* Number of Questions */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Number of Questions</label>
          <div className="flex gap-2 flex-wrap">
            {[3, 5, 8, 10].map(n => (
              <button
                key={n}
                onClick={() => updateConfig('totalQuestions', n)}
                className={`w-12 h-10 rounded-lg text-sm font-medium border transition-all ${
                  config.totalQuestions === n
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-background border-border hover:bg-accent'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        <Separator />

        {/* Job Description */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium">Job Description</label>
            <Badge variant="outline" className="text-xs">Optional</Badge>
          </div>
          <Textarea
            placeholder="Paste a job description here to get role-specific questions tailored to the position..."
            value={config.jobDescription}
            onChange={e => updateConfig('jobDescription', e.target.value)}
            rows={4}
            className="resize-none text-sm"
          />
        </div>

        <Button onClick={handleStart} className="w-full h-11 text-base font-semibold" size="lg">
          Start Interview →
        </Button>
      </CardContent>
    </Card>
  );
}
